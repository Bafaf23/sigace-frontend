"use client";

import Loading from "@/app/loading";
import Banner from "@/components/atom/Banner";
import InfoCard from "@/components/atom/InfoCard";
import AccessDenied from "@/components/molecules/AccessDenied";
import HeaderDashbord from "@/components/molecules/HeaderDashbord";
import {
  CartesianGrid,
  Legend,
  Tooltip,
  BarChart,
  XAxis,
  YAxis,
  Bar,
} from "recharts";
import { useAuth } from "@/context/AuthContext";
import { metricsAdmin } from "@/services/metrics/metricsSudo";
import {
  faBook,
  faFilePen,
  faUser,
  faUserTie,
  faCircleInfo,
} from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();

  const [metrics, setMetrics] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!user?.user?.id_period) {
      if (!authLoading) setDataLoading(false);
      return;
    }

    const fetchDashboardMetrics = async () => {
      try {
        await metricsAdmin().then((data) => setMetrics(data));
      } catch (error) {
        console.error(
          "❌ [SIGACE UI]: Error recuperando métricas del panel administrativo:",
          error,
        );
      } finally {
        setDataLoading(false);
      }
    };

    fetchDashboardMetrics();
  }, [user, authLoading]);

  if (authLoading || dataLoading) return <Loading />;

  if (
    !user ||
    user.user.role == "estudiantes" ||
    user.user.role == "profesores"
  )
    return <AccessDenied />;

  return (
    <section className="space-y-6">
      <HeaderDashbord user={user} nameI={`Bienvenido, ${user?.user.name}`} />
      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        <InfoCard
          label="Total de estudiantes"
          value={metrics?.students || 0}
          icon={faUser}
          colorClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 backdrop-blur-md"
          description="Alumnos inscritos en el período"
        />

        <InfoCard
          label="Total de secciones"
          value={metrics?.sections || 0}
          icon={faBook}
          colorClass="bg-blue-500/10 text-blue-600 dark:text-blue-400 backdrop-blur-md"
          description="Divisiones de aula activas"
        />

        <InfoCard
          label="Total de docentes"
          value={metrics?.teachers || 0}
          icon={faUserTie}
          colorClass="bg-purple-500/10 text-purple-600 dark:text-purple-400 backdrop-blur-md"
          description="Personal docente registrado"
        />

        <InfoCard
          label="Pensum académico"
          value={metrics?.subject || 0}
          icon={faFilePen}
          colorClass="bg-amber-500/10 text-amber-600 dark:text-amber-400 backdrop-blur-md"
          description="Asignaturas base cargadas"
        />

        <div className="col-span-2 md:col-span-4">
          <Banner
            title="La segurida es lo primero"
            icon={faCircleInfo}
            message="Garantisemos la seguridad no compartas tus credenciales con nadien."
          />
        </div>
      </section>
      <section className="mt-6 md:flex justify-between items-center md:flex-col lg:flex-row hidden">
        <div>
          <h2 className="text-3xl dark:text-zinc-200 font-extrabold mb-4">
            Total de estudiantes por género
          </h2>

          <BarChart
            width={800}
            height={400}
            data={metrics?.gender || []}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="period" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="male"
              fill="#05b7ed"
              name="Hombres"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="female"
              fill="#9207e8"
              name="Mujeres"
              radius={[5, 6, 0, 0]}
            />
          </BarChart>
        </div>
        <div>
          <h2 className="text-3xl dark:text-zinc-200 font-extrabold mb-4">
            Estudiantes aplazados y aprbados, reprobados
          </h2>

          <BarChart
            width={800}
            height={400}
            data={metrics?.enrollmentPA || []}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="period" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="apalzados"
              fill="#f5d002"
              name="Apalzados"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="reprobados"
              fill="#fc5203"
              name="Reprobados"
              radius={[5, 6, 0, 0]}
            />
            <Bar
              dataKey="aprobados"
              fill="#07db6a"
              name="Aprobados"
              radius={[5, 6, 0, 0]}
            />
          </BarChart>
        </div>
      </section>
    </section>
  );
}
