import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

const STUDENTS_COLLECTION = 'students';

// Un documento por alumno (nunca un blob gigante) para que dos escrituras
// simultáneas de dos dispositivos distintos no se pisen entre sí.
export function useStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, STUDENTS_COLLECTION),
      (snapshot) => {
        setStudents(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  return { students, loading, error };
}

export { STUDENTS_COLLECTION };
