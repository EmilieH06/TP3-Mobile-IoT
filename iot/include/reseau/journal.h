#pragma once

#include <time.h>

void initialiserFirebase();
void gererFirebase();
bool firebaseEstPret();
void journaliserEvenement(const char* type, time_t heure, const char* uidBadge = nullptr);
bool envoyerMesure(float temperature, time_t heure);

struct ConfigurationCoffre {
  int code;
  double tempMin;
  double tempMax;
};

enum StatutConfiguration {
  CONFIGURATION_TROUVEE,
  CONFIGURATION_ABSENTE,
  CONFIGURATION_ERREUR
};

StatutConfiguration recupererConfigurationCoffre(ConfigurationCoffre& configuration);

enum StatutBadge {
  BADGE_INCONNU,
  BADGE_REFUSE,
  BADGE_TROUVE,
  BADGE_ERREUR
};

StatutBadge verifierExistenceBadge(const char* uid);
bool recupererCodeCoffre(int& code);