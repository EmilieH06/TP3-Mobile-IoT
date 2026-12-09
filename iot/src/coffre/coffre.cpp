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
  OUVERT, 
  FERME, 
  SAISIE_CODE,
  OUVERTURE_REFUSEE,
  BADGE_AUTORISE, 
};

static EtatCoffre etat = NON_ENREGISTRE;
static int codeEnregistre = 0;
static unsigned long derniereActivite = 0;

void initialiserCoffre() {
  initialiserVerrou();
  initialiserBoutons();
}

bool coffreEstFerme() {
  return etat == FERME || etat == BADGE_AUTORISE ||
         etat == SAISIE_CODE || etat == OUVERTURE_REFUSEE;
}

StatutConfiguration actualiserConfigurationCoffre(ConfigurationCoffre& configuration) {
  StatutConfiguration resultat = recupererConfigurationCoffre(configuration);
  if (resultat == CONFIGURATION_TROUVEE) {
    codeEnregistre = configuration.code;
    if (etat == NON_ENREGISTRE) {
      etat = OUVERT;
      afficherCoffreJumele();
      viderAfficheur();
      Serial.println("Coffre jumele et OUVERT : pret pour le bouton A.");
    }
  }
  return resultat;
}

void gererCoffre() {
  bool a = nouvelAppuiA();
  bool b = nouvelAppuiB();

  switch (etat) {
    case NON_ENREGISTRE:
      break;

    case OUVERT:
      if (a) {
        etat = FERME;
        fermerVerrou();
      }
      break;

    case FERME: {
      StatutBadge resultat;
      if (gererBadge(resultat)) {
        if (resultat == BADGE_TROUVE) {
          etat = BADGE_AUTORISE;
          clignoterCouleur(0, 255, 0, 3);
        } else if (resultat == BADGE_INCONNU || resultat == BADGE_REFUSE) {
          etat = OUVERTURE_REFUSEE;
          clignoterCouleur(255, 0, 0, 3);
        }
      }
      break;
    }

    case BADGE_AUTORISE:
      if (actualiserClignotement()) {
        afficherCouleur(0, 255, 0);
        if (recupererCodeCoffre(codeEnregistre)) {
          etat = SAISIE_CODE;
          commencerSaisie();
          derniereActivite = millis();
        } else {
          Serial.println("Code non lu : verification impossible.");
          etat = FERME;
          afficherCouleur(255, 0, 0);
        }
      }
      break;

    case SAISIE_CODE:
      if (millis() - derniereActivite >= 5000) {
        viderAfficheur();
        etat = FERME;
        afficherCouleur(255, 0, 0);

        Serial.println("Inactivité détecté: retour à la fermeture");
        break;
      }
      if (a || b) {
        derniereActivite = millis();
      }
      if (saisieTerminee(a, b)) {
        if (lireCodeSaisi() == codeEnregistre) {
          etat = OUVERT;
          ouvrirVerrou();
        } else {
          // https://en.cppreference.com/w/c/chrono/time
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
}
