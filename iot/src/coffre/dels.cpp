#include "coffre/dels.h"

#include <Arduino.h>

#define DEL1_PIN 23
#define DEL2_PIN 26
#define DEL3_PIN 27

void initialiserDels() {
  pinMode(DEL1_PIN, OUTPUT);
  pinMode(DEL2_PIN, OUTPUT);
  pinMode(DEL3_PIN, OUTPUT);

  digitalWrite(DEL1_PIN, HIGH);
  afficherDel2(false);
  digitalWrite(DEL3_PIN, LOW);
}

void afficherCoffreOuvert() {
  digitalWrite(DEL1_PIN, HIGH);
  afficherDel2(false);
}

void afficherCoffreFerme() {
  digitalWrite(DEL1_PIN, LOW);
  afficherDel2(true);
}

void afficherCoffreJumele() {
  digitalWrite(DEL3_PIN, HIGH);
}

void afficherDel2(bool allumee) {
  digitalWrite(DEL2_PIN, allumee ? HIGH : LOW);
}
