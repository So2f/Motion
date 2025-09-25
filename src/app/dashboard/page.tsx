'use client'

import React, { useState, useEffect } from "react";
import { Briefcase, Calendar, Award, TrendingUp } from "lucide-react";
import { DragDropContext } from "@hello-pangea/dnd";
import KanbanColumn from "@/components/dashboard/KanBanColumn";
import { CandidatureSDK as Candidature, type Candidature as CandidatureType } from "@/sdk/Candidature.mock";
// import { CANDIDATURE_SCHEMA, type Candidature } from "@/entities/candidature";
// import candidatureSchema from "@/entities/candidature.json";

import StatsCard from "@/components/dashboard/StatsCard";

export default function Dashboard() {
  const [candidatures, setCandidatures] = useState<CandidatureType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCandidatures();
  }, []);

  const loadCandidatures = async () => {
    try {
      const data = await Candidature.list("-created_date");
      if (data.length === 0) {
        await Candidature.seed();
        const seeded = await Candidature.list("-created_date");
        setCandidatures(seeded);
      } else {
        setCandidatures(data);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des candidatures:", error);
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) {
      return;
    }

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const sourceStatus = source.droppableId;
    const destStatus = destination.droppableId;

    // Build mutable buckets without sorting to preserve manual order
    const buckets: Record<string, CandidatureType[]> = {
      a_postuler: [],
      candidature_envoyee: [],
      en_cours: [],
      entretien: [],
      resultat: [],
    };
    for (const c of candidatures) {
      buckets[c.statut].push(c);
    }

    // Find and remove the dragged item from source bucket
    const sourceList = buckets[sourceStatus];
    const [moved] = sourceList.splice(source.index, 1);

    // Update statut if column changed
    if (sourceStatus !== destStatus) {
      moved.statut = destStatus as CandidatureType["statut"];
    }

    // Insert into destination bucket at destination.index
    const destList = buckets[destStatus];
    destList.splice(destination.index, 0, moved);

    // Merge buckets back into a single list (order across columns is not important for rendering)
    const merged: CandidatureType[] = [
      ...buckets.a_postuler,
      ...buckets.candidature_envoyee,
      ...buckets.en_cours,
      ...buckets.entretien,
      ...buckets.resultat,
    ];

    // Optimistic UI update
    setCandidatures(merged);

    try {
      await Candidature.update(draggableId, { statut: destStatus as any });
    } catch (error) {
      console.error("Erreur lors de la mise à jour de la candidature:", error);
      // Revert on error
      loadCandidatures();
    }
  };

  // Statistiques calculées
  const totalCandidatures = candidatures.length;
  const entretiens = candidatures.filter(
    (c) => c.statut === "entretien" || c.statut === "resultat"
  ).length;
  const offres = candidatures.filter(
    (c) => c.statut === "resultat" && c.resultat === "offre"
  ).length;
  const tauxReponse =
    totalCandidatures > 0
      ? Math.round((entretiens / totalCandidatures) * 100)
      : 0;

  // Grouper par statut
  const candidaturesParStatut = {
    a_postuler: candidatures.filter((c) => c.statut === "a_postuler"),
    candidature_envoyee: candidatures.filter((c) => c.statut === "candidature_envoyee"),
    en_cours: candidatures.filter((c) => c.statut === "en_cours"),
    entretien: candidatures.filter((c) => c.statut === "entretien"),
    resultat: candidatures.filter((c) => c.statut === "resultat"),
  } as const;

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="flex gap-6 overflow-x-auto">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="min-w-72 h-96 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Statistiques */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6 tracking-tight">
          Tableau de bord
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Candidatures totales"
            value={totalCandidatures}
            icon={Briefcase}
            gradient="bg-gradient-to-r from-blue-500 to-blue-600"
            trend={12}
          />
          <StatsCard
            title="Entretiens obtenus"
            value={entretiens}
            icon={Calendar}
            gradient="bg-gradient-to-r from-purple-500 to-purple-600"
            trend={8}
          />
          <StatsCard
            title="Offres reçues"
            value={offres}
            icon={Award}
            gradient="bg-gradient-to-r from-teal-500 to-teal-600"
            trend={25}
          />
          <StatsCard
            title="Taux de réponse"
            value={`${tauxReponse}%`}
            icon={TrendingUp}
            gradient="bg-gradient-to-r from-green-500 to-green-600"
          />
        </div>
      </div>


      {/* Vue Kanban */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 tracking-tight">
          Suivi des candidatures
        </h2>

        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-6 overflow-x-auto pb-4">
            {Object.entries(candidaturesParStatut).map(([status, candidaturesList]) => (
              <KanbanColumn
                key={status}
                status={status}
                candidatures={candidaturesList}
              />
            ))}
          </div>
        </DragDropContext>
      </div>
    </div>
  );
}
