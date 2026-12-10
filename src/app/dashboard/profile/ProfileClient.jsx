"use client";

import Loading from "@/app/loading";
import Button from "@/components/atom/Button";
import Icon from "@/components/atom/Icon";
import Input from "@/components/atom/Input";
import { useTheme } from "@/context/ThemeProvider";
import Image from "next/image";
import Modal from "@/components/organism/Modal";
import ViewInfo from "@/components/atom/ViewInfo";
import { useAuth } from "@/context/AuthContext";
import { getInfoProfile } from "@/services/user/getInfoProfile";
import { faAccusoft, faCodepen } from "@fortawesome/free-brands-svg-icons";
import {
  faAddressBook,
  faCalendar,
  faCity,
  faColonSign,
  faDownload,
  faEdit,
  faEllipsis,
  faIdBadge,
  faIdCard,
  faPalette,
  faPhone,
  faPowerOff,
  faRightFromBracket,
  faTriangleExclamation,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect } from "react";
import { faSquareLetterboxd } from "@fortawesome/free-brands-svg-icons/faSquareLetterboxd";
import { faIdCardClip } from "@fortawesome/free-solid-svg-icons/faIdCardClip";
import { icon } from "@fortawesome/fontawesome-svg-core";
import { faChartPie } from "@fortawesome/free-solid-svg-icons/faChartPie";

export default function ProfileClient() {
  const [user, setUser] = useState({});
  const [options, setOption] = useState(false);
  const [school, setSchool] = useState({});
  const [open, setOpen] = useState(false);
  const { handleLogout } = useAuth();
  const [loading, setLoading] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  useEffect(() => {
    const getProfile = async () => {
      setLoading(true);
      const data = await getInfoProfile();
      setUser(data.data);
      setSchool(data.school);
      setLoading(false);
    };
    getProfile();
  }, []);

  if (loading || !user) {
    return <Loading />;
  }

  const URLR2 = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;

  const director = school?.usersByRole?.director[0];

  const name = school?.name?.slice(5).toUpperCase().trim();
  const numberSIG = school?.SIG?.slice(3);
  const inicial = name?.charAt(0);
  const year = new Date().getFullYear();

  const baseTitium = `${inicial}${numberSIG}${year}XXXX`;

  const portadaRole = {
    student: "/portada-estudiante.jpeg",
    administrador: "/portada-ad.jpeg",
    teacher: "portada-docente.jpeg",
  };

  const optionsSys = [
    {
      name: "Cambiar tema",
      onClick: toggleTheme,
      icon: faPalette,
      className: "text-zinc-800 dark:text-zinc-200 hover:bg-zinc-400/20",
    },
    {
      name: "Actualizar datos",
      onClick: () => setOpen(true),
      icon: faEdit,
      className: "text-zinc-800 dark:text-zinc-200 hover:bg-zinc-400/20",
    },
    {
      name: "Cerrar sesión",
      onClick: handleLogout,
      icon: faRightFromBracket,
      className: "bg-red-500/20 text-red-500 hover:bg-red-700/50",
    },
  ];

  const srcPortada = portadaRole[user?.role] || "/portada.jpeg";

  return (
    <div className="flex flex-col space-y-4 h-full md:px-15 px-5">
      {/* HEADER PRINCIPAL - ADAPTADO A ZINC / ORANGE */}
      <section className="relative bg-zinc-50 dark:bg-zinc-900 p-4 sm:p-5 rounded-3xl border border-slate-300/80 dark:border-zinc-800 w-full">
        {/* Foto portada con altura controlada en lugar de porcentajes */}
        <div className="relative bg-zinc-700 rounded-2xl h-36 sm:h-48 md:h-56 overflow-hidden">
          <Image
            src={srcPortada || "/portada.jpeg"}
            alt={`Portada de perfil para ${user?.role || "usuario"} en SIGACE`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 800px"
            className="object-cover object-top-[100px]"
          />
        </div>

        <Modal
          title="Estamos trabajando para mejorar tu experiencia"
          isOpen={open}
          onClose={() => setOpen(false)}
        >
          <p className="text-slate-600 dark:text-zinc-400">
            Pronto esta opción estará disponible.
          </p>
        </Modal>

        {/* Avatar y nombre: flujo normal con margen negativo en lugar de absolute */}
        <div className="px-2 sm:px-4 -mt-8 relative z-10 flex gap-4 w-full">
          {/* Avatar */}
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-cyan-500 dark:bg-orange-500 ring-4 ring-zinc-50 dark:ring-zinc-900">
            <span className="text-3xl font-bold text-white uppercase">
              {user?.name ? user.name.charAt(0) : ""}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4 pt-8 w-full">
            {/* Nombre, Rol y Correo */}
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                <h1 className="text-xl md:text-2xl font-black tracking-tight text-slate-800 dark:text-zinc-100 capitalize truncate ">
                  {user?.name} {user?.last_name}
                </h1>
                <span className="bg-orange-500/30 py-0.5 px-3 rounded-2xl text-xs sm:text-sm font-bold text-orange-500">
                  {user?.role}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <p className="font-medium text-cyan-600 dark:text-cyan-400 mt-0.5 truncate">
                  <span className="dark:text-zinc-400 text-zinc-500 text-sm">
                    {user?.email || "Usuario"}
                  </span>
                </p>
                <div className="relative">
                  <button
                    className="dark:text-white dark:hover:text-zinc-200 hover:cursor-pointer"
                    type="button"
                    aria-expanded={options}
                    onClick={() => {
                      setOption(!options);
                    }}
                  >
                    <Icon icon={faEllipsis} className="text-2xl" />
                  </button>
                  {options && (
                    <div className="absolute transition-all -left-30 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-4 rounded-2xl w-50 flex flex-col gap-2">
                      {optionsSys.map((option) => (
                        <button
                          key={option.name}
                          className={`flex gap-2 items-center p-2 rounded-2xl ${option.className}`}
                          onClick={option.onClick}
                        >
                          <Icon icon={option.icon} />
                          <h3>{option.name}</h3>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Información del usuario */}
        <div className="bg-zinc-200/60 dark:bg-zinc-700/50 p-4 mt-5 rounded-2xl">
          {/* 1 columna en móvil, 2 columnas desde sm en adelante */}
          <div className="grid lg:grid-cols-4 md:grid-cols-3 grid-cols-2 gap-3">
            <ViewInfo label="Cédula" icon={faIdCard} info={user?.id_card} />
            <ViewInfo icon={faPhone} label="Teléfono" info={user?.phone} />
            <ViewInfo
              icon={faIdBadge}
              label="ID del sistema"
              info={user?.id_user}
            />
            <ViewInfo
              icon={faAccusoft}
              label="Estatus"
              info={user?.is_active ? "Activo" : "Inactivo"}
            />
            <ViewInfo
              icon={faCalendar}
              label="Fecha de registro"
              info={
                user?.created_at
                  ? new Date(user.created_at).toLocaleDateString("es-VE")
                  : "-"
              }
            />
          </div>
        </div>
      </section>

      {/* PANEL DERECHO: DATOS INSTITUCIONALES */}
      {school && (
        <section className="grid md:grid-cols-3 grid-cols-1 gap-3">
          {/* escuela */}
          <div className="space-y-6 flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 col-span-2">
            {/* Encabezado del Panel */}
            <div className="space-y-1">
              <div className="flex gap-5">
                <div className="dark:bg-white/80 rounded-2xl">
                  <Image
                    src={`${URLR2}/${school?.logo}`}
                    alt={`Logo de ${school?.name}`}
                    width={100}
                    height={100}
                  />
                </div>
                <div className="w-full">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-zinc-100 tracking-tighteright">
                      {school?.name || "Liceo aquí"}
                    </h2>
                    <div className="bg-orange-500/30 py-1 px-5 rounded-2xl">
                      <span className="font-bold  text-orange-500">
                        {school?.SIG || "SIG aquí"}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-15">
                    <ViewInfo
                      icon={faCodepen}
                      label="código DEA"
                      info={school?.code_DEA || "DEA aquí"}
                    />
                    <ViewInfo
                      label="Director"
                      icon={faUser}
                      info={
                        `${director?.name || "null"} ${director?.last_name || "null"}` ||
                        "DEA aquí"
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Contenido Principal: Adaptable de 1 columna a 2 en pantallas medianas */}
            <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-2 gap-4 dark:bg-zinc-700/50 bg-zinc-200/60 p-3 rounded-2xl">
              <span className="col-span-1 md:col-span-2">
                <ViewInfo
                  icon={faAddressBook}
                  label="dirección"
                  info={school?.address || "dirección"}
                />
              </span>
              <ViewInfo
                icon={faCity}
                label="ciudad"
                info={school?.city || "ciudad aquí"}
              />
              <ViewInfo
                icon={faSquareLetterboxd}
                label="correo"
                info={school?.email || "correo aquí"}
              />
              <ViewInfo
                icon={faPhone}
                label="teléfono"
                info={school?.phone || "teléfono aquí"}
              />
              <ViewInfo
                label="CDCE"
                info={school?.cdcee?.name || "CDCE aquí"}
              />
              <ViewInfo
                icon={faIdCardClip}
                label="base de matrícula"
                info={baseTitium}
                className="dark:text-orange-400 text-cyan-500"
              />
            </div>
          </div>
          {/* centro de descarga */}
          {user?.role == "administrador" && (
            <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 border-zinc-200 p-6 rounded-2xl space-y-2">
              <h1 className="dark:text-zinc-100 font-bold text-xl">
                Centro de descargas
              </h1>
              <div className="dark:bg-zinc-700/80 bg-zinc-200/60 p-4 rounded-2xl">
                <p className="dark:text-zinc-100 text-md">
                  Descarga la información del sistema para hacer migraciones.
                </p>
              </div>
              <div className="flex gap-5 mt-5">
                <Button
                  icon={faDownload}
                  classNameBtn="bg-green-600 text-white w-full hover:bg-green-800"
                  onClick={() => setOpen(true)}
                >
                  Estudiantes
                </Button>
              </div>
            </div>
          )}
        </section>
      )}

      <section>
        {user.role !== "estudiante" && (
          <div className="space-y-3">
            <h1 className="dark:text-zinc-100 font-bold text-lg">
              Zona de peligro
            </h1>
            {/* banner */}
            <div className="bg-red-500/30 p-2 rounded-2xl flex gap-2">
              <Icon
                icon={faTriangleExclamation}
                className="text-2xl text-amber-500 py-2 px-1"
              />
              <div>
                <h2 className="font-bold text-red-500">
                  Información importante
                </h2>
                <p className="text-red-500 text-sm">
                  Aquí tendrás la opción de desactivar tu cuenta, pasados 30
                  dias se eliminara definitivamente del sistema.
                </p>
              </div>
            </div>
            <Button icon={faPowerOff} classNameBtn="bg-amber-500 text-white">
              Desactivar mi cuenta
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
