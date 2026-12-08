"use client";

import Loading from "@/app/loading";
import Button from "@/components/atom/Button";
import Icon from "@/components/atom/Icon";
import AcademicRecord from "@/components/organism/AcademicRecord";
import FormInscrip from "@/components/organism/FormIncrip";
import Modal from "@/components/organism/Modal";
import { getPeriodStudent } from "@/services/enrollment/getPeriodStudent";
import { getRecordStudent } from "@/services/student/getRecordStudent";
import { getStudentByI } from "@/services/student/getStudentById";
import { getSubjectPending } from "@/services/student/getSubjectPending";
import ViewInfo from "@/components/atom/ViewInfo";
import {
  faArrowLeft,
  faFileClipboard,
  faFileLines,
  faGraduationCap,
  faInfoCircle,
  faShirt,
  faShoePrints,
  faEdit,
  faTag,
  faWeightHanging,
  faRulerVertical,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { faUserGroup } from "@fortawesome/free-solid-svg-icons/faUserGroup";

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

    const allStudentData = async () => {
      try {
        setLoading(true);

        const studentPromise = getStudentByI(tuition_number);
        const recordPromise = getRecordStudent(tuition_number);
        const periodStudentPromise = getPeriodStudent(tuition_number);
        const pendingSubjectsPromise = getSubjectPending(tuition_number);

        const [resStudent, dataPeriodStudent, dataSubjectPending, dataRecord] =
          await Promise.all([
            studentPromise,
            periodStudentPromise,
            pendingSubjectsPromise,
            recordPromise,
          ]);
        if (resStudent?.data) {
          setStudent(resStudent.data);
        } else if (dataRecord?.data) {
          setStudent(dataRecord.data);
        }

        if (dataPeriodStudent?.data) {
          setPeriodStudent(
            Array.isArray(dataPeriodStudent.data)
              ? dataPeriodStudent.data
              : [dataPeriodStudent.data],
          );
        }

        // Si el servicio getSubjectPending retorna un array directo o un objeto con .pending
        const pendingData =
          dataSubjectPending?.data?.pending ||
          dataSubjectPending?.data ||
          dataSubjectPending;
        if (Array.isArray(pendingData)) {
          setPendingSubjects(pendingData);
        } else {
          setPendingSubjects([]);
        }
      } catch (error) {
        console.error("❌ Error al cargar expediente del estudiante:", error);
      } finally {
        setLoading(false);
      }
    };

    allStudentData();
  }, [tuition_number]);

  if (loading) {
    return <Loading />;
  }

  if (!student) {
    return (
      <section className="text-center p-20 max-w-md mx-auto">
        <div className="bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 p-4 rounded-xl border border-red-100 dark:border-red-900/50 mb-4">
          <p className="font-bold">Error de Carga</p>
          <p className="text-xs mt-1">
            No se pudo recuperar la información del estudiante en la base de
            datos de SIGACE.
          </p>
        </div>
        <Button
          onClick={() => router.back()}
          classNameBtn="text-md font-bold text-cyan-600 dark:text-cyan-400 hover:underline"
        >
          Volver
        </Button>
      </section>
    );
  }

  const periodActive = periodStudent.find(
    (perio) => perio?.status === "activo",
  );

  const profile = student?.physicalProfile || {};
  const sizes = profile.sizes || {};

  const shirtSize = sizes.shirt || "-";
  const pantsSize = sizes.pants || "-";
  const shoesSize = sizes.shoes || "-";
  const weight = profile.weight ? `${profile.weight} kg` : "-";
  const height = profile.height ? `${profile.height} cm` : "-";

  return (
    <div className="max-w-8xl mx-15 p-3 space-y-4">
      {/* Modal Edit */}
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Editar Información del Estudiante"
      >
        <FormInscrip mode="edit" student={student} />
      </Modal>

      {/* HEADER DEL ESTUDIANTE */}
      <section className="flex flex-col space-y-1 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/60 rounded-2xl p-6 shadow-sm gap-4">
        <div className="flex items-center space-x-1">
          <span className="text-zinc-400">
            <Icon icon={faUser} />
          </span>
          <h2 className="text-sm text-zinc-400">Informacion del estudiane</h2>
        </div>
        <div className="flex justify-between items-center gap-3">
          {/* informacion basica */}
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-black text-slate-800 dark:text-zinc-100">
              {student.studentInfo?.firstName} {student.studentInfo?.lastName}
            </h1>
            {/*  <Button
                onClick={() => setIsOpen(true)}
                icon={faEdit}
                classNameBtn="p-1 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 rounded-lg transition-colors"
              /> */}
          </div>
          {/* CONDICIÓN DEL ESTUDIANTE */}
          <div className="flex flex-col gap-1 items-end border-slate-100 dark:border-zinc-800">
            <span className="text-md font-bold text-slate-700 dark:text-zinc-200 block mt-0.5">
              {student.tuitionNumber || "No asignado"}
            </span>
            {student.condition === "repitiente" ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/50 tracking-wide">
                Repitiente
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-black bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50 capitalize tracking-wide">
                {student.condition.replace("_", " ") || "Regular"}
              </span>
            )}
          </div>
        </div>
        <div className="bg-zinc-100 p-5 rounded-2xl border border-zinc-200 grid grid-cols-4">
          <div className="space-y-1">
            <ViewInfo label="Cedula" info={student.studentInfo.idCard} />
            <ViewInfo label="Telefono" info={student.studentInfo.phone} />
            <ViewInfo label="correo" info={student.studentInfo.email} />
          </div>
          <div className="space-y-1">
            <ViewInfo
              label="fecha de nacimineto"
              info={new Date(student.studentInfo.birthDate).toLocaleDateString(
                "es-VE",
              )}
            />
            <ViewInfo label="estado de nacimiento" info={student.state} />
            <ViewInfo label="edad" info={student.studentInfo.age} />
          </div>
          <div className="space-y-1">
            <ViewInfo
              label="fecha de ingreso"
              info={new Date(student.created_at).toLocaleDateString("es-VE")}
            />
            <ViewInfo
              label="ultima actualizacion"
              info={new Date(student.updated_at).toLocaleDateString("es-VE")}
            />
            <ViewInfo
              label="Año y seccion"
              info={`${student.enrollment.year || "sin inscripcion"} ${student.enrollment.section || "sin inscripcion"}`}
            />
          </div>
          <div className="grid grid-cols-2 space-y-1">
            <ViewInfo label="talla de camisa" info={shirtSize} />
            <ViewInfo label="talla de pantalon" info={pantsSize} />
            <ViewInfo label="Talla de zapatos" info={shoesSize} />
            <ViewInfo label="Altura" info={height} />
            <ViewInfo label="Peso" info={weight} />
            <ViewInfo
              label="condicion medica"
              info={student.physicalProfile.medicalCondition}
            />
            <ViewInfo
              label="allergias"
              info={student.physicalProfile.allergies}
            />
          </div>
        </div>
      </section>

      {/* SECCIÓN DE DETALLES */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* COLUMNA IZQUIERDA: representante */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/60 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-1">
            <span className="text-zinc-400">
              <Icon icon={faUserGroup} />
            </span>
            <h2 className="text-sm text-zinc-400">
              Informacion del representante
            </h2>
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-zinc-200 uppercase tracking-wider border-b border-slate-100 dark:border-zinc-800 pb-2 flex items-center gap-2">
            {student.representative.fullName}
          </h2>

          <div className="bg-zinc-100 p-3 border border-zinc-200 rounded-xl grid grid-cols-2">
            <div>
              <ViewInfo label="Cedula" info={student.representative.document} />
              <ViewInfo label="Telefono" info={student.representative.phone} />
              <ViewInfo label="correo" info={student.representative.email} />
            </div>
            <div>
              <ViewInfo
                label="parentesco"
                info={student.representative.relationship}
              />
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA: MATERIAS PENDIENTES */}
        <div className="md:col-span-1 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/60 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-zinc-800 pb-2">
            <h2 className="text-md font-bold text-slate-800 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-2">
              <Icon
                icon={faFileClipboard}
                className="text-cyan-500 dark:text-cyan-400"
              />
              Asignaturas Pendinetes
            </h2>
            <span className="text-[10px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 px-2.5 py-1 rounded-md border border-blue-100 dark:border-blue-900/50">
              {pendingSubjects.length || 0} Registradas
            </span>
          </div>

          {pendingSubjects.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border border-slate-100 dark:border-zinc-800">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-zinc-800/80 text-slate-500 dark:text-zinc-400 uppercase text-[9px] font-bold tracking-wider border-b border-slate-200 dark:border-zinc-800">
                    <th className="p-3">Asignatura</th>
                    <th className="p-3 text-center">Oport. 1</th>
                    <th className="p-3 text-center">Oport. 2</th>
                    <th className="p-3 text-center">Oport. 3</th>
                    <th className="p-3 text-center">Definitiva</th>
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
                        className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/40 transition-colors"
                      >
                        <td className="p-3">
                          <p className="text-xs font-bold text-slate-700 dark:text-zinc-200 uppercase">
                            {subject.name}
                          </p>
                          <p className="text-[9px] text-slate-400 dark:text-zinc-400 font-medium">
                            Asignatura del año anterior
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
                            className={`font-mono text-xs font-black px-1.5 py-0.5 rounded ${
                              isPassed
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
            <div className="text-center py-12 bg-slate-50 dark:bg-zinc-800/40 border border-dashed border-slate-200 dark:border-zinc-700/60 rounded-xl">
              <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                Este Estudiante no posee asignaturas pendientes del año
                anterior.
              </p>
              <p className="text-[10px] text-slate-400 dark:text-zinc-400 mt-0.5">
                Su estatus administrativo actual es regular sin deudas
                académicas.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* RÉCORD ACADÉMICO */}
      <section>
        {periodStudent && (
          <AcademicRecord
            periodStudent={periodStudent}
            idStudent={tuition_number}
          />
        )}
      </section>
    </div>
  );
}
