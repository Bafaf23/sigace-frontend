import { useState, useEffect } from "react";
import { getRecordStudent } from "@/services/student/getRecordStudent";
import TarjetaMateriaNotas from "../molecules/TarjetaMateriaNotas";
import Icon from "../atom/Icon";
import {
  faBook,
  faBookBookmark,
  faBoxArchive,
  faChain,
  faCheck,
  faGraduationCap,
} from "@fortawesome/free-solid-svg-icons";

export default function RecordAcademico({ periodStudent, idStudent }) {
  const [selectedPeriod, setSelectedPeriod] = useState(0);
  const [loading, setLoading] = useState(false);
  const [subjectsList, setSubjectsList] = useState([]);
  const [lapses, setLapse] = useState([]);
  const [openLapso, setOpenLapso] = useState(null);

  const period = periodStudent?.[selectedPeriod];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    if (!period || !idStudent) return;

    getRecordStudent(idStudent, period.period.id)
      .then((data) => {
        const periodData = data?.data;

        const newData = periodData?.find((n) => n.is_active === true) || [];

        setLapse(periodData);
        setSubjectsList(newData || []);
      })
      .catch((err) => {
        console.error("❌ Error al traer el récord de SIGACE:", err);
        setSubjectsList([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [period, idStudent]);

  if (!periodStudent) {
    return (
      <div className="w-full text-center p-8 bg-white dark:bg-zinc-800 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm transition-colors">
        <p className="text-sm text-slate-500 dark:text-zinc-400">
          No se encontraron récords académicos disponibles.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="w-full text-center p-12 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm transition-colors">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500 mx-auto mb-4" />
        <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium">
          Sincronizando calificaciones...
        </p>
      </div>
    );
  }

  return (
    <div className="w-fullspace-y-6 h-full">
      {/* Selector de Período */}
      <div className="flex flex-col gap-4 bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm transition-colors">
        <div className="space-y-3">
          <div className="space-x-2 flex items-center">
            <span className="text-orange-500">
              <Icon icon={faGraduationCap} />
            </span>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-zinc-100 tracking-tight">
              Récord Académico ({period.period.name})
            </h2>
          </div>
          <div className="flex gap-10 items-center">
            <select
              className="bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700/70 rounded-xl p-2.5 text-sm font-medium text-slate-700 dark:text-zinc-200 focus:ring-2 focus:ring-orange-500 focus:outline-none shadow-sm cursor-pointer transition-colors"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(parseInt(e.target.value, 10))}
            >
              {periodStudent.map((rec, index) => (
                <option
                  key={rec?.period?.id || index}
                  value={index}
                  className="bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-200"
                >
                  Periodo academico - {rec?.period?.name}
                </option>
              ))}
            </select>

            <div>
              <p className="text-sm text-cyan-600 dark:text-cyan-400 font-semibold mt-0.5">
                {period?.section?.year?.name} — Sección &quot;
                {period?.section?.name}&quot;
              </p>
              <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium">
                Estatus:{" "}
                <span className="font-semibold text-slate-700 dark:text-zinc-200">
                  {period?.status}
                </span>
              </p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-700/20 p-5 rounded-2xl">
          {!lapses || lapses.length === 0 ? (
            <div className="text-center py-8 px-4 rounded-xl text-md text-slate-500 dark:text-zinc-400">
              No hay información de calificaciones asociada a este estudiante
            </div>
          ) : (
            <div className="space-y-6">
              {lapses.map((lapse, index) => (
                <section
                  key={lapse.id || `${lapse.lapse_name}-${index}`}
                  className="space-y-3 w-full"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-2">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-zinc-200">
                      {lapse.lapse_name || `Lapso ${index + 1}`}
                    </h2>
                    <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                      {lapse.subjects?.length || 0}
                      {lapse.subjects?.length === 1 ? "materia" : "materias"}
                    </span>
                  </div>

                  {lapse.subjects?.length > 0 ? (
                    <div className="">
                      {lapse.subjects.map((subject, subIndex) => (
                        <TarjetaMateriaNotas
                          key={
                            subject.code_subject ||
                            subject.id ||
                            `${subject.name}-${subIndex}`
                          }
                          subject={subject}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-zinc-400 italic py-2">
                      No hay materias registradas en este lapso.
                    </p>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
