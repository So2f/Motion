
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Droppable } from "@hello-pangea/dnd";
import CandidatureCard from './CandidatureCard';
import { Calendar } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const columnConfig = {
  a_postuler: {
    title: "À postuler",
    color: "bg-gray-100 text-gray-700",
    bgClass: "bg-gradient-to-br from-gray-50 to-gray-100"
  },
  candidature_envoyee: {
    title: "Candidature envoyée", 
    color: "bg-blue-100 text-blue-700",
    bgClass: "bg-gradient-to-br from-blue-50 to-blue-100"
  },
  en_cours: {
    title: "En cours",
    color: "bg-yellow-100 text-yellow-700", 
    bgClass: "bg-gradient-to-br from-yellow-50 to-yellow-100"
  },
  entretien: {
    title: "Entretien",
    color: "bg-purple-100 text-purple-700",
    bgClass: "bg-gradient-to-br from-purple-50 to-purple-100"
  },
  resultat: {
    title: "Résultat",
    color: "bg-teal-100 text-teal-700",
    bgClass: "bg-gradient-to-br from-teal-50 to-teal-100"
  }
};

const prioriteColors = {
  haute: "bg-red-100 text-red-700 border-red-200",
  moyenne: "bg-yellow-100 text-yellow-700 border-yellow-200",
  basse: "bg-green-100 text-green-700 border-green-200"
};

export default function KanbanColumn({ status, candidatures }) {
  const config = columnConfig[status];
  
  return (
    <div className="flex-1 min-w-72">
      {/* ? Check the rounded corner of the kanban */}
      <Card className="h-full glass-effect border-0 shadow-lg flex flex-col p-0">
        <CardHeader className={`${config.bgClass} rounded-t-xl border-b pt-6`}>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold text-gray-900">
              {config.title}
            </CardTitle>
            <Badge className={`${config.color} font-semibold`}>
              {candidatures.length}
            </Badge>
          </div>
        </CardHeader>
        <Droppable droppableId={status} type="candidature"
          renderClone={(provided, snapshot, rubric) => {
            const c = candidatures[rubric.source.index];
            return (
              <div
                ref={provided.innerRef}
                {...provided.draggableProps}
                {...provided.dragHandleProps}
                style={{ ...(provided.draggableProps.style as React.CSSProperties), zIndex: 1000 }}
                className="border-0 shadow-2xl ring-2 ring-teal-500 bg-white rounded-xl p-4 w-full"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 text-sm mb-1 truncate">{c.nom_poste}</h4>
                    <p className="text-xs text-gray-500 mb-2 font-medium">{c.nom_entreprise}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {c.date_candidature ? format(new Date(c.date_candidature), "d MMM", { locale: fr }) : "Non définie"}
                        </span>
                      </div>
                      <Badge className={`text-xs ${prioriteColors[c.priorite]} border`}>
                        {c.priorite}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            );
          }}
        >
          {(provided, snapshot) => (
            <CardContent
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={`flex-grow p-4 space-y-3 transition-colors duration-300 ${
                snapshot.isDraggingOver ? config.bgClass : ''
              } overflow-visible`}
            >
              {candidatures.map((candidature, index) => (
                <CandidatureCard 
                  key={candidature.id}
                  candidature={candidature}
                  index={index}
                />
              ))}
              {provided.placeholder}
              {candidatures.length === 0 && !snapshot.isDraggingOver && (
                <div className="text-center pt-12 text-gray-400">
                  <p className="text-sm font-medium">Déposez ici</p>
                </div>
              )}
            </CardContent>
          )}
        </Droppable>
      </Card>
    </div>
  );
}
