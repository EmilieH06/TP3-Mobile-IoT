#include "badge/badge.h"
#include <Wire.h>
#include <Adafruit_PN532.h>
#include <cstring>

#define SDA_PIN 21
#define SCL_PIN 22

Adafruit_PN532 nfc(-1, -1);

const uint8_t UID_AUTORISE[] = { 0x15, 0x17, 0x2D, 0x07 }; //temporaire ***
//le badge sera accepté dans l'application, alors à enlever et/ou modifier ***

bool badgeEstConfirme = false;

void initialiserBadge() {
  Wire.setPins(SDA_PIN, SCL_PIN);
  nfc.begin();

  uint32_t versionData = nfc.getFirmwareVersion();

  if (!versionData) {
    Serial.println("PN532 introuvable!");
    while (true) {
      delay(1000);
    }
  }

  Serial.print("PN532 detecte, firmware v");
  Serial.print((versionData >> 16) & 0xFF);
  Serial.print('.');
  Serial.println((versionData >> 8) & 0xFF);

  nfc.SAMConfig();
}

bool badgeConfirme() {
  return badgeEstConfirme;
}

void badgeConfirmeReinitialise() {
  badgeEstConfirme = false;
}

void gererBadge() {
  uint8_t uid[7];
  uint8_t uidLength;
  bool tagPresent = nfc.readPassiveTargetID(
    PN532_MIFARE_ISO14443A, uid, &uidLength, 100
  );

  bool estAutorise(uint8_t* uid, uint8_t uidLength);

  if (tagPresent) {
    const int compareTab = std::memcmp(UID_AUTORISE, uid, uidLength); //temporaire ***
    //le badge sera accepté dans l'application, alors à enlever et/ou modifier ***
  
    if (compareTab == 0) {
      Serial.printf("Accès ACCORDÉ");
      badgeEstConfirme = true;
    }
    else {
      Serial.printf("Accès REFUSÉ");
    }
  }
}

//tag
//0x150x170x2D0x07
//carte
//0xB10x030xF50x06