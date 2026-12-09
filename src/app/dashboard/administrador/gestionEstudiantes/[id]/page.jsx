"use client";

import Loading from "@/app/loading";
import Button from "@/components/atom/Button";
import Icon from "@/components/atom/Icon";
import ViewInfo from "@/components/atom/ViewInfo";
import AcademicRecord from "@/components/organism/AcademicRecord";
import FormInscrip from "@/components/organism/FormIncrip";
import Modal from "@/components/organism/Modal";
import { getPeriodStudent } from "@/services/enrollment/getPeriodStudent";
import { getRecordStudent } from "@/services/student/getRecordStudent";
import { getStudentByI } from "@/services/student/getStudentById";
import { getSubjectPending } from "@/services/student/getSubjectPending";
import {
  faArrowLeft,
  faEdit,
  faFileClipboard,
  faUser,
  faUserGroup,
} from "@fortawesome/free-solid-svg-icons";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Helper para formatear fechas de forma segura
const formatDate = (dateString) => {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? "—" : date.toLocaleDateString("es-VE");
};

export default function StudentRecords() {
  const { id: tuition_number } = useParams();
  const router = useRouter();

  const [student, setStudent] = useState(null);
  const [pendingSubjects, setPendingSubjects] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [periodStudent, setPeriodStudent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tuition_number) return;

    const fetchAllStudentData = async () => {
      try {
        setLoading(true);

        const [resStudent, dataPeriodStudent, dataSubjectPending, dataRecord] =
          await Promise.all([
            getStudentByI(tuition_number),
            getPeriodStudent(tuition_number),
            getSubjectPending(tuition_number),
            getRecordStudent(tuition_number),
          ]);

        setStudent(resStudent?.data || dataRecord?.data || null);

        if (dataPeriodStudent?.data) {
          setPeriodStudent(
            Array.isArray(dataPeriodStudent.data)
              ? dataPeriodStudent.data
              : [dataPeriodStudent.data],
          );
        }

        const pendingData =
          dataSubjectPending?.data?.pending ||
          dataSubjectPending?.data ||
          dataSubjectPending;

        setPendingSubjects(Array.isArray(pendingData) ? pendingData : []);
      } catch (error) {
        console.error("❌ Error al cargar expediente del estudiante:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllStudentData();
  }, [tuition_number]);

  if (loading) return <Loading />;

  if (!student) {
    return (
      <section className="text-center p-10 md:p-20 max-w-md mx-auto">
        <div className="bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 p-5 rounded-2xl border border-red-100 dark:border-red-900/50 mb-4">
          <p className="font-bold text-sm">Error de Carga</p>
          <p className="text-xs mt-1">
            No se pudo recuperar la información del estudiante en la base de
            datos de SIGACE.
          </p>
        </div>
        <Button
          onClick={() => router.back()}
          classNameBtn="inline-flex items-center gap-2 text-sm font-bold text-cyan-600 dark:text-cyan-400 hover:underline"
        >
          <Icon icon={faArrowLeft} />
          Volver
        </Button>
      </section>
    );
  }

  // Extracción segura de datos anidados
  const info = student.studentInfo || {};
  const enrollment = student.enrollment || {};
  const profile = student.physicalProfile || {};
  const sizes = profile.sizes || {};
  const rep = student.representative || {};

  const conditionText = student.condition
    ? student.condition.replace(/_/g, " ")
    : "Regular";

  const enrollmentDisplay =
    enrollment.year || enrollment.section
      ? `${enrollment.year || ""} ${enrollment.section || ""}`.trim()
      : "Sin inscripción";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-6">
      {/* MODAL DE EDICIÓN */}
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Editar Información del Estudiante"
      >
        <FormInscrip mode="edit" student={student} />
      </Modal>

      {/* HEADER E INFORMACIÓN DEL ESTUDIANTE */}
      <section className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-400">
            <Icon icon={faUser} className="text-xs" />
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Información del Estudiante
            </h2>
          </div>

          {/* Botón de edición listo para usarse */}
          <Button
            onClick={() => setIsOpen(true)}
            icon={faEdit}
            title="Editar estudiante"
            classNameBtn="p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 rounded-lg transition-colors"
          />
        </div>

        {/* NOMBRE, MATRÍCULA Y CONDICIÓN */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-zinc-100 tracking-tight">
              {info.firstName} {info.lastName}
            </h1>
            <p className="text-md text-slate-500 dark:text-zinc-400 mt-0.5">
              Matrícula:{" "}
              <span className="font-bold text-slate-700 dark:text-zinc-300">
                {student.tuitionNumber || "No asignada"}
              </span>
            </p>
          </div>

          <div className="flex items-center sm:flex-col sm:items-end gap-2">
            {student.condition === "repitiente" ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/50 tracking-wide">
                Repitiente
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50 capitalize tracking-wide">
                {conditionText}
              </span>
            )}
          </div>
        </div>

        {/* GRILLA DE DATOS PERSONALES Y FÍSICOS */}
        <div className="bg-slate-50 dark:bg-zinc-800/50 p-5 rounded-2xl border border-slate-200/80 dark:border-zinc-700/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2.5">
            <ViewInfo label="Cédula" info={info.idCard || "—"} />
            <ViewInfo label="Teléfono" info={info.phone || "—"} />
            <ViewInfo label="Correo" info={info.email || "—"} />
          </div>

          <div className="space-y-2.5">
            <ViewInfo
              label="Fecha de nacimiento"
              info={formatDate(info.birthDate)}
            />
            <ViewInfo
              label="Estado de nacimiento"
              info={student.state || "—"}
            />
            <ViewInfo label="Edad" info={info.age ? `${info.age} años` : "—"} />
          </div>

          <div className="space-y-2.5">
            <ViewInfo
              label="Fecha de ingreso"
              info={formatDate(student.created_at)}
            />
            <ViewInfo
              label="Última actualización"
              info={formatDate(student.updated_at)}
            />
            <ViewInfo label="Año y sección" info={enrollmentDisplay} />
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 bg-zinc-700/30 py-1 px-3 rounded-md">
            <ViewInfo label="Talla camisa" info={sizes.shirt || "—"} />
            <ViewInfo label="Talla pantalón" info={sizes.pants || "—"} />
            <ViewInfo label="Zapatos" info={sizes.shoes || "—"} />
            <ViewInfo
              label="Altura"
              info={profile.height ? `${profile.height} cm` : "—"}
            />
            <ViewInfo
              label="Peso"
              info={profile.weight ? `${profile.weight} kg` : "—"}
            />
            <ViewInfo
              label="Condición médica"
              info={profile.medicalCondition || "Ninguna"}
            />
            <div className="col-span-2">
              <ViewInfo
                label="Alergias"
                info={profile.allergies || "Ninguna"}
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN DE DETALLES: REPRESENTANTE Y MATERIAS PENDIENTES */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* COLUMNA IZQUIERDA: REPRESENTANTE */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-zinc-400">
            <Icon icon={faUserGroup} className="text-xs" />
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Información del Representante
            </h2>
          </div>

          <h3 className="text-xl font-bold text-slate-800 dark:text-zinc-100 uppercase tracking-wide border-b border-slate-100 dark:border-zinc-800 pb-3">
            {rep.fullName || "No registrado"}
          </h3>

          <div className="bg-slate-50 dark:bg-zinc-800/50 p-4 border border-slate-200/80 dark:border-zinc-700/60 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <ViewInfo label="Cédula" info={rep.document || "—"} />
              <ViewInfo label="Teléfono" info={rep.phone || "—"} />
              <ViewInfo label="Correo" info={rep.email || "—"} />
            </div>
            <div className="space-y-2.5">
              <ViewInfo label="Parentesco" info={rep.relationship || "—"} />
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA: ASIGNATURAS PENDIENTES */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-zinc-800 pb-3">
            <h2 className="text-sm font-bold text-slate-800 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-2">
              <Icon
                icon={faFileClipboard}
                className="text-cyan-500 dark:text-cyan-400"
              />
              Asignaturas Pendientes
            </h2>
            <span className="text-[11px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 px-2.5 py-1 rounded-md border border-blue-100 dark:border-blue-900/50">
              {pendingSubjects.length} Registradas
            </span>
          </div>

          {pendingSubjects.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-zinc-800">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-zinc-800/80 text-slate-500 dark:text-zinc-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200 dark:border-zinc-800">
                    <th className="p-3">Asignatura</th>
                    <th className="p-3 text-center">Op. 1</th>
                    <th className="p-3 text-center">Op. 2</th>
                    <th className="p-3 text-center">Op. 3</th>
                    <th className="p-3 text-center">Def.</th>
                    <th className="p-3 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                  {pendingSubjects.map((subject, index) => {
                    const finalGrade = parseFloat(subject.final_grade || 0);
                    const isPassed = finalGrade >= 10;
                    return (
                      <tr
                        key={subject.id || index}
                        className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                      >
                        <td className="p-3">
                          <p className="text-xs font-bold text-slate-700 dark:text-zinc-200 uppercase">
                            {subject.name}
                          </p>
                          <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-medium">
                            Año anterior
                          </p>
                        </td>
                        <td className="p-3 font-mono text-xs text-center text-slate-600 dark:text-zinc-300">
                          {subject.opp_1_grade ?? "—"}
                        </td>
                        <td className="p-3 font-mono text-xs text-center text-slate-600 dark:text-zinc-300">
                          {subject.opp_2_grade ?? "—"}
                        </td>
                        <td className="p-3 font-mono text-xs text-center text-slate-600 dark:text-zinc-300">
                          {subject.opp_3_grade ?? "—"}
                        </td>
                        <td className="p-3 text-center">
                          <span
                            className={`font-mono text-xs font-black px-2 py-0.5 rounded ${
                              subject.final_grade == null
                                ? "text-slate-400"
                                : isPassed
                                  ? "text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60"
                                  : "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60"
                            }`}
                          >
                            {subject.final_grade ?? "—"}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span
                            className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                              subject.status === "APROBADA"
                                ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/50"
                                : subject.status === "REPROBADA"
                                  ? "bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-100 dark:border-red-900/50"
                                  : "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-100 dark:border-amber-900/50"
                            }`}
                          >
                            {subject.status || "CURSANDO"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-10 px-4 bg-slate-50 dark:bg-zinc-800/40 border border-dashed border-slate-200 dark:border-zinc-700/60 rounded-xl">
              <p className="text-xs font-semibold text-slate-600 dark:text-zinc-300">
                Sin asignaturas pendientes del año anterior
              </p>
              <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-1">
                El estatus académico del estudiante se encuentra al día.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* RÉCORD ACADÉMICO */}
      {periodStudent?.length > 0 && (
        <section>
          <AcademicRecord
            periodStudent={periodStudent}
            idStudent={tuition_number}
          />
        </section>
      )}
    </div>
  );
}
