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
  digitalWrite(DEL2_PIN, LOW);
  digitalWrite(DEL3_PIN, LOW);
}

void afficherCoffreOuvert() {
  digitalWrite(DEL1_PIN, HIGH);
  digitalWrite(DEL2_PIN, LOW);
}

void afficherCoffreFerme() {
  digitalWrite(DEL1_PIN, LOW);
  digitalWrite(DEL2_PIN, HIGH);
}

void afficherCoffreJumele() {
  digitalWrite(DEL3_PIN, HIGH);
}