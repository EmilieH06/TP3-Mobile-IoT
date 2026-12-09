#include "badge/badge.h"
#include <Wire.h>
#include <Adafruit_PN532.h>
#include <cstring>
#include "reseau/journal.h"

#define SDA_PIN 21
#define SCL_PIN 22

Adafruit_PN532 nfc(-1, -1);

static char uidBadgeCourant[15];
static bool badgeDejaLu = false;

void initialiserBadge() {
  // https://docs.espressif.com/projects/arduino-esp32/en/latest/api/i2c.html#setpins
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

void convertirUID(uint8_t* uid, uint8_t uidLength, char* uidHex) {
  //https://stackoverflow.com/questions/58009680/convert-ascii-byte-char-array-to-hex-byte-array
  const char hex[] = "0123456789ABCDEF";

  for (int i = 0; i < uidLength; i++) {
    uidHex[i * 2] = hex[uid[i] >> 4];
    uidHex[i * 2 + 1] = hex[uid[i] & 0xF];
  }
  uidHex[uidLength * 2] = '\0';
}

const char* obtenirUidBadge() {
  return uidBadgeCourant;
}

bool gererBadge(StatutBadge& resultat) {
  uint8_t uid[7];
  uint8_t uidLength;
  bool tagPresent = nfc.readPassiveTargetID(
    PN532_MIFARE_ISO14443A, uid, &uidLength, 100
  );

  if (!tagPresent) {
    badgeDejaLu = false;
    return false;
  }
  if (badgeDejaLu) return false;
  badgeDejaLu = true;

  // https://en.cppreference.com/w/c/chrono/time
  time_t heureBadge = time(nullptr);
  char uidHex[15];
  convertirUID(uid, uidLength, uidHex);
  resultat = verifierExistenceBadge(uidHex);

  if (resultat == BADGE_INCONNU) {
    journaliserEvenement("BADGE_INCONNU", heureBadge, uidHex);
    Serial.println("Badge inconnu.");
  } else if (resultat == BADGE_REFUSE) {
    journaliserEvenement("BADGE_REFUSE", heureBadge, uidHex);
    Serial.println("Accès REFUSÉ.");
  } else if (resultat == BADGE_TROUVE) {
    //https://www.geeksforgeeks.org/cpp/cpp-strcpy/
    strcpy(uidBadgeCourant, uidHex);
    Serial.println("Accès ACCORDÉ.");
  }
  return true;
}

//tag
//0x150x170x2D0x07
//carte
//0xB10x030xF50x06