#include "coffre/verrou.h"

#include <Arduino.h>
#include <ESP32Servo.h>
#include <time.h>

#include "afficheur/afficheur.h"
#include "matrice/matrice.h"
#include "reseau/journal.h"
#include "badge/badge.h"
#include "coffre/dels.h"

const int BROCHE_SERVO = 25;
static const unsigned int DUREE_MOUVEMENT_SERVO = 300;
static Servo servo;

void initialiserVerrou() {
  servo.attach(BROCHE_SERVO);
  servo.write(90);
}

static void deplacerServo(int direction) {
  servo.write(direction);
  delay(DUREE_MOUVEMENT_SERVO);
  servo.write(90);
}

void ouvrirVerrouAuDemarrage() {
  deplacerServo(0);
}

void fermerVerrou() {
  time_t heure = time(nullptr);  // https://en.cppreference.com/w/c/chrono/time
  deplacerServo(180);
  afficherCouleur(255, 0, 0);
  afficherCoffreFerme();
  viderAfficheur();
  Serial.println("Coffre FERME : appuie sur A ou B pour commencer la saisie.");
  journaliserEvenement("FERMETURE", heure);
}

void ouvrirVerrou() {
  time_t heure = time(nullptr);  // https://en.cppreference.com/w/c/chrono/time
  deplacerServo(0);
  afficherCouleur(0, 0, 0);
  afficherCoffreOuvert();
  viderAfficheur();
  journaliserEvenement("OUVERTURE", heure, obtenirUidBadge());
}
