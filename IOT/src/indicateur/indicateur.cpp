#include "indicateur/indicateur.h"
#include <Arduino.h>

#define DEL_1 23
#define DEL_2 22
#define DEL_3 26

void initialiserIndicateur() {
    pinMode(DEL_1, OUTPUT);
    pinMode(DEL_2, OUTPUT);
    pinMode(DEL_3, OUTPUT);
    allumerDel(DEL_1);
}

void allumerDel(int del) {
    digitalWrite(del, HIGH);
}

void eteindreDel(int del) {
    digitalWrite(del, LOW);
}