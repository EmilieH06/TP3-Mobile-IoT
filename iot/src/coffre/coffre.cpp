#include "coffre/coffre.h"

#include <Arduino.h>
#include <time.h>

#include "afficheur/afficheur.h"
#include "matrice/matrice.h"
#include "reseau/journal.h"
#include "coffre/boutons.h"
#include "coffre/dels.h"
#include "coffre/verrou.h"
#include "badge/badge.h"

enum EtatCoffre { 
  NON_ENREGISTRE,
  PROG_SAISIE, 
  PROG_REUSSIE,
  PROG_REFUSEE, 
  OUVERT, 
  FERME, 
  SAISIE_OUVERTURE, 
  OUVERTURE_REFUSEE,
  BADGE_AUTORISE, 
};

static EtatCoffre etat = NON_ENREGISTRE;
static int codeEnregistre = 0;
static ConfigurationCoffre configuration;
static const unsigned long INTERVALLE_CONFIGURATION = 60000;
static unsigned long derniereLectureConfiguration = 0;
static bool configurationDemandee = false;
static time_t heureChangement = 0;
static unsigned long derniereActivite = 0;

void initialiserCoffre() {
  initialiserVerrou();
  initialiserBoutons();
}

void actualiserConfigurationCoffre() {
  // Firebase.ready() doit aussi etre appele entre les lectures pour renouveler le jeton.
  if (!firebaseEstPret()) {
    return;
  }
  unsigned long maintenant = millis();
  if (configurationDemandee &&
      maintenant - derniereLectureConfiguration < INTERVALLE_CONFIGURATION) {
    return;
  }
  derniereLectureConfiguration = maintenant;
  configurationDemandee = true;

  if (recupererConfigurationCoffre(configuration) == CONFIGURATION_TROUVEE &&
      etat == NON_ENREGISTRE) {
    codeEnregistre = configuration.code;
    etat = OUVERT;
    afficherCoffreJumele();
    viderAfficheur();
    Serial.println("Coffre jumele et OUVERT : pret pour le bouton A.");
  }
}

static void commencerProgrammation() {
  etat = PROG_SAISIE;
  clignoterCouleur(255, 80, 0);
  commencerSaisie();
}

void gererCoffre() {
  bool a = nouvelAppuiA();
  bool b = nouvelAppuiB();
  bool bLong = appuiLongB(etat == OUVERT);

  switch (etat) {
    case NON_ENREGISTRE:
      break;

    case OUVERT:
      if (a) {
        etat = FERME;
        fermerVerrou();
      } else if (bLong) {
        commencerProgrammation();
      }
      break;

    case PROG_SAISIE:
      actualiserClignotement();
      if (saisieTerminee(a, b)) {
        int codeSaisi = lireCodeSaisi();
        int codeFirestore;

        if (recupererCodeCoffre(codeFirestore) && codeSaisi == codeFirestore) {
          codeEnregistre = codeFirestore;
          heureChangement = time(nullptr); // https://en.cppreference.com/w/c/chrono/time
          etat = PROG_REUSSIE;
          clignoterCouleur(0, 255, 0, 3);
        } else {
          etat = PROG_REFUSEE;
          clignoterCouleur(255, 0, 0, 3);
        }
      }
      break;

    case PROG_REUSSIE:
      if (actualiserClignotement()) {
        etat = OUVERT;
        afficherCouleur(0, 255, 0);
        journaliserEvenement("CHANGEMENT_CODE", heureChangement);
        Serial.println("Coffre OUVERT : pret pour le bouton A.");
      }
      break;

    case PROG_REFUSEE:
      if (actualiserClignotement()) 
        commencerProgrammation();
      break;

    case FERME:
      gererBadge();
      if (badgeConfirme()) {
        if (recupererCodeCoffre(codeEnregistre)) {
          etat = BADGE_AUTORISE;
        }
        badgeConfirmeReinitialise();
      }
      break;
    
    case BADGE_AUTORISE:
      if (actualiserClignotement()) {
        etat = SAISIE_OUVERTURE;
        commencerSaisie();
        derniereActivite = millis();
      }
      break;

    case SAISIE_OUVERTURE:
      if (a || b) {
        derniereActivite = millis();
      }
      if (millis() - derniereActivite >= 5000) {
        viderAfficheur();
        etat = FERME;

        Serial.println("Inactivité détecté: retour à la fermeture");
        break;
      }
      if (saisieTerminee(a, b)) {
        if (lireCodeSaisi() == codeEnregistre) {
          etat = OUVERT;
          ouvrirVerrou();
        } else {
          journaliserEvenement("CODE_ERRONE", time(nullptr), obtenirUidBadge());
          viderAfficheur();
          etat = OUVERTURE_REFUSEE;
          clignoterCouleur(255, 0, 0, 3);
        }
      }
      break;

    case OUVERTURE_REFUSEE:
      if (actualiserClignotement()) {
        etat = FERME;
        afficherCouleur(255, 0, 0);
      }
      break;
  }
  actualiserConfigurationCoffre();
}
