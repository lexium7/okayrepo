import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { Toast } from './components/Toast';
import { SiguienteView } from './views/SiguienteView';
import { ListaView } from './views/ListaView';
import { FormView } from './views/FormView';
import { useStudents } from './hooks/useStudents';
import { usePointer } from './hooks/usePointer';
import { useDia } from './hooks/useDia';
import { DIAS, DIA_OTROS, diaDe } from './lib/constants';
import { sortedStudents } from './lib/seatOrder';
import { newStudentId, saveStudent, deleteStudent } from './lib/studentsApi';
import { ensureAuth } from './firebase';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [view, setView] = useState('siguiente');
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState('');
  const [dia, setDia] = useDia();
  const [pointerIndex, setPointerIndex] = usePointer(dia);
  const { students, loading, error } = useStudents(authReady);

  const conteo = useMemo(() => {
    const c = {};
    for (const s of students) c[diaDe(s)] = (c[diaDe(s)] || 0) + 1;
    return c;
  }, [students]);

  useEffect(() => {
    ensureAuth()
      .then(() => setAuthReady(true))
      .catch((e) => setAuthError(e));
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 1800);
  }

  function handleChangeView(v) {
    if (v === 'agregar') setEditingId(null);
    setView(v);
  }

  function handleEdit(id) {
    setEditingId(id);
    setView('agregar');
  }

  async function handleSave(id, fields, photoFile) {
    try {
      const recordId = id || newStudentId();
      await saveStudent(recordId, fields, photoFile);
      showToast('Guardado ✓');
      if (fields.dia && fields.dia !== dia) setDia(fields.dia);
      setEditingId(null);
      setView('lista');
    } catch {
      showToast('No se pudo guardar. Revisa tu conexión.');
    }
  }

  function handleCancel() {
    setEditingId(null);
    setView('lista');
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar este registro? No se puede deshacer.')) return;
    try {
      await deleteStudent(id);
      showToast('Registro eliminado');
      setEditingId(null);
      setView('lista');
    } catch {
      showToast('No se pudo eliminar. Revisa tu conexión.');
    }
  }

  if (authError) {
    return <div className="loading-msg">No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.</div>;
  }

  if (!authReady || loading) {
    return <div className="loading-msg">Cargando lista…</div>;
  }

  if (error) {
    return <div className="loading-msg">Error al cargar los datos. Revisa tu conexión.</div>;
  }

  const list = sortedStudents(students.filter((s) => diaDe(s) === dia));
  const diasVisibles = conteo[DIA_OTROS] || dia === DIA_OTROS
    ? [...DIAS, { key: DIA_OTROS, label: 'Otros' }]
    : DIAS;
  const editingStudent = editingId ? students.find((s) => s.id === editingId) : null;

  return (
    <>
      <Header
        count={list.length}
        view={view}
        onChangeView={handleChangeView}
        dias={diasVisibles}
        dia={dia}
        conteo={conteo}
        onChangeDia={(d) => { setDia(d); setEditingId(null); }}
      />
      <div className="view">
        {view === 'siguiente' && (
          <SiguienteView list={list} pointerIndex={pointerIndex} setPointerIndex={setPointerIndex} />
        )}
        {view === 'lista' && <ListaView list={list} onEdit={handleEdit} />}
        {view === 'agregar' && (
          <FormView
            editingStudent={editingStudent}
            defaultDia={dia === DIA_OTROS ? '' : dia}
            onSave={handleSave}
            onCancel={handleCancel}
            onDelete={handleDelete}
          />
        )}
      </div>
      <Toast message={toast} />
    </>
  );
}
