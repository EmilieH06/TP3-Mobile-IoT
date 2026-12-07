import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import React, { createContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { auth, db } from "../../firebaseConfig";
import { AppUser, AppUserAvatar } from "../types/appUser";
import { AuthContextType } from "../types/auth";

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

// Firebase connecte le compte avant que son profil soit enregistré.
let inscriptionEnCours = false;

export function AuthContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>();
  const [isLoading, setIsLoading] = useState(true);
  const [appUser, setUser] = useState<AppUser | undefined>();
  const [appUserAvatar, setUserAvatar] = useState<AppUserAvatar | null>(null);

  //https://firebase.google.com/docs/auth/web/password-auth?hl=fr#web
  async function register(
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    passwordConfirmation: string,
  ) {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert("Votre prénom et votre nom sont requis.");
      return;
    }
    if (password !== passwordConfirmation) {
      Alert.alert("Vos mots de passe doivent être identiques.");
      return;
    }
    if (inscriptionEnCours) {
      Alert.alert("Une inscription est déjà en cours.");
      return;
    }
    inscriptionEnCours = true;
    let compteCree = false;
    await createUserWithEmailAndPassword(auth, email, password)
      .then(async (userCredential) => {
        compteCree = true;
        //https://firebase.google.com/docs/firestore/manage-data/add-data?hl=fr
        await setDoc(doc(db, "users", userCredential.user.uid), {
          firstName: firstName,
          lastName: lastName,
        });

        if (appUserAvatar?.avatar) {
          const avatar: AppUserAvatar = {
            userId: userCredential.user.uid,
            avatar: appUserAvatar.avatar,
          };

          setUserAvatar(avatar);

          //https://github.com/react-native-async-storage/async-storage
          //https://loveandroid.medium.com/asyncstorage-in-react-native-607b8afb5b96
          await AsyncStorage.setItem(
            `avatar_${userCredential.user.uid}`,
            JSON.stringify(avatar),
          );
        }

        setUser({ id: userCredential.user.uid, firstName, lastName });
        setIsAuthenticated(true);
      })
      .catch(async (error) => {
        if (compteCree) {
          console.error("Erreur lors de l'enregistrement du profil.", error);
          try {
            await signOut(auth);
            setUser(undefined);
            setUserAvatar(null);
            setIsAuthenticated(false);
          } catch (signOutError) {
            console.error("Erreur lors de la déconnexion.", signOutError);
            setIsAuthenticated(true);
          }
          Alert.alert("Compte créé, mais le profil ou l'avatar n'a pas pu être enregistré.");
          return;
        }
        //https://firebase.google.com/docs/auth/admin/errors?hl=fr
        const errorCode = error.code;

        if (errorCode === "auth/invalid-email") {
          Alert.alert("Cette adresse courriel n'est pas valide.");
        } else if (errorCode === "auth/email-already-in-use") {
          Alert.alert("Cette adresse courriel est déjà utilisée.");
        } else {
          Alert.alert("Une erreur inattendue est survenue lors de l'inscription.");
        }
      })
      .finally(() => {
        inscriptionEnCours = false;
      });
  }

  async function login(email: string, password: string) {
    //https://firebase.google.com/docs/auth/web/password-auth?hl=fr
    signInWithEmailAndPassword(auth, email, password)
      .then(async () => {
        try {
          router.replace("/(auth)/(tabs)/vaults");
        } catch (error) {
          console.error("Une erreur est survenue lors du chargement de l'avatar.");
        }
      })
      .catch((error) => {
        const errorCode = error.code;

        //https://firebase.google.com/docs/auth/admin/errors?hl=fr
        if (errorCode === "auth/invalid-email") {
          Alert.alert("Cette adresse courriel n'est pas valide.");
        } else if (errorCode === "auth/invalid-password") {
          Alert.alert("Ce mot de passe n'est pas valide.");
        } else {
          Alert.alert("Une erreur inattendue est survenue lors de la connexion.");
        }
      });
  }

  async function logout() {
    //https://firebase.google.com/docs/auth/web/password-auth?hl=fr
    await signOut(auth)
      .then(async () => {
        setUserAvatar(null);
        setUser(undefined);

        router.replace("/login");
      })
      .catch(() => {
        Alert.alert("Une erreur inattendue est survenue lors de la déconnexion.");
      });
  }

  async function changeAvatar() {
    //https://docs.expo.dev/versions/latest/sdk/imagepicker/
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("La permission d'accéder à la galerie de photos a été refusée !");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      const avatar: AppUserAvatar = {
        userId: auth.currentUser?.uid ?? "",
        avatar: result.assets[0].uri,
      };

      setUserAvatar(avatar);

      if (auth.currentUser) {
        //https://github.com/react-native-async-storage/async-storage
        //https://loveandroid.medium.com/asyncstorage-in-react-native-607b8afb5b96
        await AsyncStorage.setItem(
          `avatar_${auth.currentUser.uid}`,
          JSON.stringify(avatar),
        );
      }
    }
  }

  async function loadAvatar(userId: string): Promise<AppUserAvatar | null> {
    try {
      //https://github.com/react-native-async-storage/async-storage
      //https://loveandroid.medium.com/asyncstorage-in-react-native-607b8afb5b96
      const storedAvatar = await AsyncStorage.getItem(`avatar_${userId}`);

      if (!storedAvatar) {
        return null;
      }

      const avatar: AppUserAvatar = JSON.parse(storedAvatar);

      if (avatar.userId === userId) {
        return avatar;
      }
      return null;
    } catch (error) {
      console.error("Une erreur est survenue lors du chargement de l'avatar.", error);
      Alert.alert("Impossible de charger l'avatar.");
      return null;
    }
  }

  async function updateUserPassword(
    oldPassword: string,
    newPassword: string,
    newPasswordConfirmation: string,
  ) {
    if (newPassword !== newPasswordConfirmation) {
      Alert.alert("Vos mots de passe doivent être identiques.");
      return;
    }

    let isValidPassword = false;
    //https://stackoverflow.com/questions/37811684/how-to-create-credential-object-needed-by-firebase-web-user-reauthenticatewith
    const credential = EmailAuthProvider.credential(
      auth.currentUser!.email!,
      oldPassword,
    );

    //https://firebase.google.com/docs/auth/web/manage-users?hl=fr
    await reauthenticateWithCredential(auth.currentUser!, credential)
      .then(() => {
        isValidPassword = true;
      })
      .catch((error) => {
        console.error(error);
      });

    if (isValidPassword) {
      //https://firebase.google.com/docs/auth/web/manage-users?hl=fr
      await updatePassword(auth.currentUser!, newPassword)
        .then(() => {
          Alert.alert("Votre mot de passe a été modifié avec succès !");
        })
        .catch((error) => {
          console.error(error);
        });
    }
  }

  useEffect(() => {
    let actif = true;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (inscriptionEnCours) return;
      try {
        if (user) {
          const docRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(docRef);
          const avatar = await loadAvatar(user.uid);
          if (!actif || auth.currentUser?.uid !== user.uid) return;

          if (docSnap.exists()) {
            setUser({
              firstName: docSnap.data().firstName,
              lastName: docSnap.data().lastName,
              id: user.uid,
            });
          } else {
            setUser(undefined);
            Alert.alert("Profil utilisateur introuvable.");
          }
          setUserAvatar(avatar);
          setIsAuthenticated(true);
        } else {
          setUser(undefined);
          setUserAvatar(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        if (!actif || auth.currentUser?.uid !== user?.uid) return;
        console.error("Une erreur est survenue lors du chargement.", error);
        Alert.alert("Impossible de charger le profil utilisateur.");
        setUser(undefined);
        setUserAvatar(null);
        setIsAuthenticated(true);
      } finally {
        if (actif) setIsLoading(false);
      }
    });
    return () => {
      actif = false;
      unsub();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        register,
        logout,
        login,
        changeAvatar,
        appUser,
        appUserAvatar,
        updateUserPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
