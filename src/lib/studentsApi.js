import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage } from '../firebase';
import { STUDENTS_COLLECTION } from '../hooks/useStudents';
import { compressImage } from './compressImage';

function photoRef(id) {
  return ref(storage, `photos/${id}.jpg`);
}

export function newStudentId() {
  return doc(collection(db, STUDENTS_COLLECTION)).id;
}

// Guarda los datos del alumno (sin la foto: eso vive aparte en Storage)
// y, si hay una foto nueva (File), la comprime y sube por separado.
export async function saveStudent(id, fields, photoFile) {
  const data = {
    nombre: fields.nombre,
    apellido: fields.apellido,
    fila: fields.fila,
    numero: fields.numero,
    carrera: fields.carrera || '',
    whatsappAlumno: fields.whatsappAlumno || '',
    whatsappContrata: fields.whatsappContrata || '',
    servicio: fields.servicio,
    pago: fields.pago,
    dia: fields.dia || '',
    registradoPor: fields.registradoPor || '',
    updatedAt: serverTimestamp(),
  };

  if (photoFile) {
    const blob = await compressImage(photoFile);
    await uploadBytes(photoRef(id), blob, { contentType: 'image/jpeg' });
    data.fotoURL = await getDownloadURL(photoRef(id));
  } else if (fields.fotoURL !== undefined) {
    data.fotoURL = fields.fotoURL;
  }

  await setDoc(doc(db, STUDENTS_COLLECTION, id), data, { merge: true });
  return id;
}

export async function deleteStudent(id) {
  await deleteDoc(doc(db, STUDENTS_COLLECTION, id));
  try {
    await deleteObject(photoRef(id));
  } catch {
    // si no había foto, no pasa nada
  }
}
