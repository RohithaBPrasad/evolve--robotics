import { collection, addDoc, getDocs, query, where, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { getDb, getBucket } from './app';

export async function uploadPrivateFile(path: string, file: File) {
  const objectRef = ref(getBucket(), path);
  await uploadBytes(objectRef, file, { contentType: file.type || 'application/octet-stream' });
  return { path, downloadURL: await getDownloadURL(objectRef) };
}
export async function removePrivateFile(path: string) { await deleteObject(ref(getBucket(), path)); }
export async function addRecord(collectionName: string, data: Record<string, unknown>) {
  return addDoc(collection(getDb(), collectionName), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
}
export async function listRecords(collectionName: string, field?: string, value?: string) {
  const base = collection(getDb(), collectionName);
  const q = field ? query(base, where(field, '==', value), orderBy('createdAt', 'desc')) : query(base, orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
export async function updateRecord(collectionName: string, id: string, data: Record<string, unknown>) {
  await updateDoc(doc(getDb(), collectionName, id), { ...data, updatedAt: serverTimestamp() });
}

/**
 * Saves a new student application for Admin review.
 * No Firebase Authentication account is created here.
 */
export async function submitStudentApplication(
  application: Record<string, unknown>
) {
  const db = getDb();

  const applicationRef = await addDoc(
    collection(db, 'applications'),
    {
      ...application,
      status: 'pending',
      submittedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
  );

  return applicationRef.id;
}
