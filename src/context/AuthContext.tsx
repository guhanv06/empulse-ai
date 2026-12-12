import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  onAuthStateChanged,
  signInWithEmailAndPassword as fbSignIn,
  createUserWithEmailAndPassword as fbSignUp,
  signOut as fbSignOut,
  User as FirebaseUser
} from "firebase/auth";
import {
  collection,
  doc,
  setDoc,
  getDocs,
  deleteDoc
} from "firebase/firestore";
import { auth, db, isFirebaseConfigured, handleFirestoreError, OperationType } from "../firebase";
import { DatasetRecord, AnalysisResponse } from "../types";

export interface AppUser {
  uid: string;
  email: string | null;
  isMock?: boolean;
}

interface AuthContextType {
  currentUser: AppUser | null;
  loading: boolean;
  isFirebaseCloud: boolean;
  datasets: DatasetRecord[];
  currentDataset: DatasetRecord | null;
  setCurrentDataset: (dataset: DatasetRecord | null) => void;
  registerUser: (email: string, pass: string) => Promise<void>;
  loginUser: (email: string, pass: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logoutUser: () => Promise<void>;
  saveDataset: (name: string, data: AnalysisResponse) => Promise<DatasetRecord>;
  fetchDatasets: () => Promise<DatasetRecord[]>;
  deleteDataset: (id: string) => Promise<void>;
  googleAccessToken: string | null;
  setGoogleAccessToken: (token: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [datasets, setDatasets] = useState<DatasetRecord[]>([]);
  const [currentDataset, setCurrentDataset] = useState<DatasetRecord | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);

  // 1. Authentication listener
  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          const userObj: AppUser = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            isMock: false
          };
          setCurrentUser(userObj);
          // Auto load user datasets
          await loadUserDatasets(userObj);
        } else {
          // If no firebaseUser is active, verify if there is an active high-fidelity local workspace sandbox session
          const localSession = localStorage.getItem("empulse_session_user");
          if (localSession) {
            try {
              const userObj = JSON.parse(localSession);
              if (userObj && userObj.isMock) {
                setCurrentUser(userObj);
                await loadUserDatasets(userObj);
                setLoading(false);
                return;
              }
            } catch (_) {}
          }
          setCurrentUser(null);
          setDatasets([]);
          setCurrentDataset(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // Offline/local sandbox session restore
      const localSession = localStorage.getItem("empulse_session_user");
      if (localSession) {
        try {
          const userObj = JSON.parse(localSession);
          setCurrentUser(userObj);
          loadUserDatasets(userObj);
        } catch (_) {
          setCurrentUser(null);
        }
      }
      setLoading(false);
    }
  }, []);

  // 2. Load Datasets indexed per-user
  const loadUserDatasets = async (user: AppUser | null) => {
    if (!user) return;
    try {
      if (isFirebaseConfigured && db && !user.isMock) {
        const path = `users/${user.uid}/datasets`;
        try {
          const querySnapshot = await getDocs(collection(db, path));
          const list: DatasetRecord[] = [];
          querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            list.push({
              id: docSnap.id,
              name: data.name,
              uploadedAt: data.uploadedAt,
              rowCount: data.rowCount,
              data: data.data as AnalysisResponse
            });
          });
          // Sort descending by date
          list.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
          setDatasets(list);
          if (list.length > 0 && !currentDataset) {
            setCurrentDataset(list[0]);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, path);
        }
      } else {
        // Mock indexed storage key
        const localKey = `empulse_datasets_${user.uid}`;
        const storedStr = localStorage.getItem(localKey);
        if (storedStr) {
          try {
            const list: DatasetRecord[] = JSON.parse(storedStr);
            list.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
            setDatasets(list);
            if (list.length > 0 && !currentDataset) {
              setCurrentDataset(list[0]);
            }
          } catch (_) {
            setDatasets([]);
          }
        } else {
          setDatasets([]);
        }
      }
    } catch (e) {
      console.error("Failed loading user datasets history:", e);
    }
  };

  // Helper local actions
  const registerUserLocally = async (email: string, pass: string) => {
    const usersStr = localStorage.getItem("empulse_registered_users") || "[]";
    let localUsers: { email: string; pass: string; uid: string }[] = [];
    try {
      localUsers = JSON.parse(usersStr);
    } catch (_) {}

    if (localUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("This email has already been registered in the local workspace registry.");
    }

    const newUid = "local_" + Math.random().toString(36).substring(2, 9);
    localUsers.push({ email, pass, uid: newUid });
    localStorage.setItem("empulse_registered_users", JSON.stringify(localUsers));

    const userObj: AppUser = {
      uid: newUid,
      email,
      isMock: true
    };
    localStorage.setItem("empulse_session_user", JSON.stringify(userObj));
    setCurrentUser(userObj);
    await loadUserDatasets(userObj);
  };

  const loginUserLocally = async (email: string, pass: string) => {
    const usersStr = localStorage.getItem("empulse_registered_users") || "[]";
    let localUsers: { email: string; pass: string; uid: string }[] = [];
    try {
      localUsers = JSON.parse(usersStr);
    } catch (_) {}

    const match = localUsers.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.pass === pass
    );

    if (!match) {
      throw new Error("Invalid credentials record. Please try registering in this sandbox environment.");
    }

    const userObj: AppUser = {
      uid: match.uid,
      email: match.email,
      isMock: true
    };
    localStorage.setItem("empulse_session_user", JSON.stringify(userObj));
    setCurrentUser(userObj);
    await loadUserDatasets(userObj);
  };

  // 3. Auth functional actions
  const registerUser = async (email: string, pass: string) => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        try {
          const credential = await fbSignUp(auth, email, pass);
          const userObj: AppUser = {
            uid: credential.user.uid,
            email: credential.user.email,
            isMock: false
          };
          setCurrentUser(userObj);
          await loadUserDatasets(userObj);
        } catch (fbErr: any) {
          const isNotAllowed = fbErr?.code === "auth/operation-not-allowed" || 
                               fbErr?.message?.includes("operation-not-allowed") ||
                               fbErr?.message?.includes("configuration");
          if (isNotAllowed) {
            console.warn("Standard Firebase Email/Password provider is disabled in Firebase console. Falling back to high-fidelity local sandbox registry.");
            await registerUserLocally(email, pass);
          } else {
            throw fbErr;
          }
        }
      } else {
        await registerUserLocally(email, pass);
      }
    } finally {
      setLoading(false);
    }
  };

  const loginUser = async (email: string, pass: string) => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        try {
          const credential = await fbSignIn(auth, email, pass);
          const userObj: AppUser = {
            uid: credential.user.uid,
            email: credential.user.email,
            isMock: false
          };
          setCurrentUser(userObj);
          await loadUserDatasets(userObj);
        } catch (fbErr: any) {
          const isNotAllowed = fbErr?.code === "auth/operation-not-allowed" || 
                               fbErr?.code === "auth/user-not-found" ||
                               fbErr?.message?.includes("operation-not-allowed") ||
                               fbErr?.message?.includes("configuration");
          if (isNotAllowed) {
            console.warn("Falling back to examine high-fidelity local sandbox registry.");
            await loginUserLocally(email, pass);
          } else {
            throw fbErr;
          }
        }
      } else {
        await loginUserLocally(email, pass);
      }
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
        const provider = new GoogleAuthProvider();
        provider.addScope("https://www.googleapis.com/auth/forms.body.readonly");
        provider.addScope("https://www.googleapis.com/auth/forms.responses.readonly");
        const result = await signInWithPopup(auth, provider);
        const credential = GoogleAuthProvider.credentialFromResult(result);
        if (credential?.accessToken) {
          setGoogleAccessToken(credential.accessToken);
        }
        const userObj: AppUser = {
          uid: result.user.uid,
          email: result.user.email,
          isMock: false
        };
        setCurrentUser(userObj);
        await loadUserDatasets(userObj);
      } else {
        const userObj: AppUser = {
          uid: "local_google_user",
          email: "sandbox-hr@company.com",
          isMock: true
        };
        setGoogleAccessToken("mock_workspace_access_token_demo_mode");
        localStorage.setItem("empulse_session_user", JSON.stringify(userObj));
        setCurrentUser(userObj);
        await loadUserDatasets(userObj);
      }
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        try {
          await fbSignOut(auth);
        } catch (e) {
          console.warn("Error signing out from live Firebase auth:", e);
        }
      }
      localStorage.removeItem("empulse_session_user");
      setGoogleAccessToken(null);
      setCurrentUser(null);
      setDatasets([]);
      setCurrentDataset(null);
    } finally {
      setLoading(false);
    }
  };

  // 4. Dataset persisting actions
  const saveDataset = async (name: string, data: AnalysisResponse): Promise<DatasetRecord> => {
    if (!currentUser) throw new Error("Anonymous users are forbidden from saving analysis.");
    
    const newDocId = `dataset_${Date.now()}`;
    const record: DatasetRecord = {
      id: newDocId,
      name,
      uploadedAt: new Date().toISOString(),
      rowCount: data.rows.length,
      data
    };

    if (isFirebaseConfigured && db && !currentUser.isMock) {
      const docPath = `users/${currentUser.uid}/datasets/${newDocId}`;
      try {
        await setDoc(doc(db, docPath), {
          name: record.name,
          uploadedAt: record.uploadedAt,
          rowCount: record.rowCount,
          data: record.data
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, docPath);
      }
    } else {
      const localKey = `empulse_datasets_${currentUser.uid}`;
      const listStr = localStorage.getItem(localKey) || "[]";
      let list: DatasetRecord[] = [];
      try {
        list = JSON.parse(listStr);
      } catch (_) {}
      list.push(record);
      localStorage.setItem(localKey, JSON.stringify(list));
    }

    // Refresh memory states
    setDatasets(prev => {
      const updated = [record, ...prev];
      return updated;
    });
    setCurrentDataset(record);
    return record;
  };

  const deleteDataset = async (id: string) => {
    if (!currentUser) return;

    if (isFirebaseConfigured && db && !currentUser.isMock) {
      const docPath = `users/${currentUser.uid}/datasets/${id}`;
      try {
        await deleteDoc(doc(db, docPath));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, docPath);
      }
    } else {
      const localKey = `empulse_datasets_${currentUser.uid}`;
      const listStr = localStorage.getItem(localKey) || "[]";
      let list: DatasetRecord[] = [];
      try {
        list = JSON.parse(listStr);
      } catch (_) {}
      const filtered = list.filter(item => item.id !== id);
      localStorage.setItem(localKey, JSON.stringify(filtered));
    }

    setDatasets(prev => {
      const remaining = prev.filter(item => item.id !== id);
      if (currentDataset?.id === id) {
        setCurrentDataset(remaining.length > 0 ? remaining[0] : null);
      }
      return remaining;
    });
  };

  const value: AuthContextType = {
    currentUser,
    loading,
    isFirebaseCloud: isFirebaseConfigured,
    datasets,
    currentDataset,
    setCurrentDataset,
    registerUser,
    loginUser,
    loginWithGoogle,
    logoutUser,
    saveDataset,
    fetchDatasets: async () => datasets,
    deleteDataset,
    googleAccessToken,
    setGoogleAccessToken
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be called inside an AuthProvider scope.");
  }
  return context;
}
