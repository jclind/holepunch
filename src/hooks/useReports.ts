import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { NewReport, Report } from '../types';

function reportsCol(uid: string) {
  return collection(db, 'users', uid, 'reports');
}

export function useReports(uid: string | undefined) {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setReports([]);
      return;
    }
    setLoading(true);
    const q = query(reportsCol(uid), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setReports(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Report, 'id'>) })),
      );
      setLoading(false);
    });
    return unsub;
  }, [uid]);

  return { reports, loading };
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(stripUndefined) as T;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, stripUndefined(v)]),
    ) as T;
  }
  return value;
}

export async function createReport(uid: string, data: NewReport): Promise<string> {
  const ref = await addDoc(reportsCol(uid), {
    ...stripUndefined(data),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function markSubmitted(uid: string, reportId: string) {
  await updateDoc(doc(db, 'users', uid, 'reports', reportId), {
    status: 'submitted',
    submittedAt: serverTimestamp(),
  });
}

export async function setPhotoPath(uid: string, reportId: string, photoPath: string) {
  await updateDoc(doc(db, 'users', uid, 'reports', reportId), { photoPath });
}

export async function removeReport(uid: string, reportId: string) {
  await deleteDoc(doc(db, 'users', uid, 'reports', reportId));
}
