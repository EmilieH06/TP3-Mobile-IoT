#pragma once

#include <time.h>

void initialiserFirebase();
void journaliserEvenement(const char* type, time_t heure, const char* uidBadge = nullptr);

enum StatutBadge {
  BADGE_INCONNU,
  BADGE_REFUSE,
  BADGE_TROUVE
};

StatutBadge verifierExistenceBadge(const char* uid);
bool recupererCodeCoffre(int& code);