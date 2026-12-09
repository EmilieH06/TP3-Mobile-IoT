#include <Arduino.h>

#include "afficheur/afficheur.h"
#include "coffre/coffre.h"
#include "coffre/dels.h"
#include "coffre/verrou.h"
#include "matrice/matrice.h"
#include "reseau/journal.h"
#include "reseau/reseau.h"
#include "badge/badge.h"
#include "capteurs/surveillance.h"

// ESP32 : boutons 32/33, TM1637 18/19, matrice 13, servo 25,
// DEL 1/2/3 23/26/27, PIR 34, DHT22 4, PN532 I2C SDA/SCL 21/22.
void setup() {
  Serial.begin(115200);

  initialiserCoffre();
  ouvrirVerrouAuDemarrage();
  initialiserAfficheur();
  afficherNonEnregistre();
  initialiserDels();
  initialiserMatrice();
  connecterWifiEtReglerHeure();
  initialiserFirebase();
  initialiserSurveillance();
  initialiserBadge();
}

void loop() {
  gererFirebase();
  gererCoffre();
  gererSurveillance();
}
