#include <Arduino.h>

#include "afficheur/afficheur.h"
#include "coffre/coffre.h"
#include "coffre/dels.h"
#include "matrice/matrice.h"
#include "reseau/journal.h"
#include "reseau/reseau.h"
#include "badge/badge.h"

void setup() {
  Serial.begin(115200);

  initialiserCoffre();
  initialiserAfficheur();
  afficherNonEnregistre();
  initialiserDels();
  initialiserMatrice();
  connecterWifiEtReglerHeure();
  initialiserFirebase();
  actualiserConfigurationCoffre();
  initialiserBadge();
}

void loop() {
  gererCoffre();
}
