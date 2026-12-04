#include "coffre/boutons.h"

#include <Arduino.h>

#define BROCHE_BOUTON_A 32
#define BROCHE_BOUTON_B 33

static int etatStableA = HIGH;
static int etatStableB = HIGH;

void initialiserBoutons() {
  pinMode(BROCHE_BOUTON_A, INPUT_PULLUP);
  pinMode(BROCHE_BOUTON_B, INPUT_PULLUP);
}

static bool nouvelAppui(int broche, int &etatStable) {
  int lecture = digitalRead(broche);
  if (lecture == etatStable) {
    return false;
  }
  delay(50);
  if (digitalRead(broche) != lecture) {
    return false;
  }
  etatStable = lecture;
  return lecture == LOW;
}

bool nouvelAppuiA() {
  return nouvelAppui(BROCHE_BOUTON_A, etatStableA);
}

bool nouvelAppuiB() {
  return nouvelAppui(BROCHE_BOUTON_B, etatStableB);
}
