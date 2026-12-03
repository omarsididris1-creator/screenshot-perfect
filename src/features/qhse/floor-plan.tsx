export function CampusMap() {
  return (
    <svg
      className="welcome-map"
      viewBox="0 0 330 200"
      role="img"
      aria-label="Illustration schématique des bâtiments et points de rassemblement"
    >
      <rect className="map-building" x="8" y="12" width="310" height="177" rx="6" />
      <path className="map-green" d="M22 23h44v153H22zM253 23h51v153h-51z" />
      <rect className="map-building" x="88" y="32" width="138" height="45" rx="2" />
      <rect className="map-building" x="88" y="96" width="63" height="47" rx="2" />
      <rect className="map-building" x="167" y="96" width="59" height="47" rx="2" />
      <path className="map-path" d="M154 55v32h118v55M120 120v42h154" />
      <text className="map-label" x="112" y="58">
        BLOC PÉDAGOGIQUE
      </text>
      <text className="map-label" x="94" y="120">
        CHIMIE
      </text>
      <text className="map-label" x="172" y="120">
        MAGASIN
      </text>
      <circle className="map-pin" cx="271" cy="145" r="12" />
      <path d="m266 145 4 4 7-8" fill="none" stroke="var(--primary-foreground)" strokeWidth="2" />
      <circle className="map-pin" cx="43" cy="78" r="12" />
      <path d="m38 78 4 4 7-8" fill="none" stroke="var(--primary-foreground)" strokeWidth="2" />
      <text className="map-label" x="88" y="183">
        SCHÉMA ILLUSTRATIF · ENPA
      </text>
    </svg>
  );
}
export function FloorPlan({ building, floor }: { building: string; floor: string }) {
  const chemistry = building.includes("Chimie");
  return (
    <svg
      className="floor-svg"
      viewBox="0 0 800 500"
      role="img"
      aria-label={`Plan de démonstration — ${building}, ${floor}`}
    >
      <defs>
        <marker
          id="route-arrow"
          viewBox="0 0 10 10"
          refX="6"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M0 0 10 5 0 10z" fill="var(--primary)" />
        </marker>
      </defs>
      <text className="floor-tiny" x="65" y="37">
        {building.toUpperCase()} · {floor.toUpperCase()}
      </text>
      <rect className="floor-room" x="70" y="68" width="660" height="327" />
      <rect className="floor-corridor" x="70" y="216" width="660" height="79" />
      <path
        className="floor-wall"
        d="M260 68v148M490 68v148M610 68v148M260 295v100M490 295v100M610 295v100"
      />
      <path
        d="M130 216h35M360 216h35M530 216h30M657 216h30M130 295h35M355 295h35M530 295h30M657 295h30"
        stroke="var(--accent)"
        strokeWidth="6"
      />
      <text className="floor-label" x="165" y="143">
        {chemistry ? "Laboratoire 01" : "Salle de cours 01"}
      </text>
      <text className="floor-label" x="375" y="143">
        {chemistry ? "Laboratoire 02" : "Salle de cours 02"}
      </text>
      <text className="floor-label" x="550" y="140">
        Stockage
      </text>
      <text className="floor-label" x="665" y="140">
        Sanitaires
      </text>
      <text className="floor-label" x="165" y="349">
        {chemistry ? "Préparation" : "Salle de cours 03"}
      </text>
      <text className="floor-label" x="375" y="349">
        {chemistry ? "Laboratoire 03" : "Salle de cours 04"}
      </text>
      <text className="floor-label" x="550" y="349">
        Bureau
      </text>
      <text className="floor-label" x="667" y="349">
        Escalier
      </text>
      <text className="floor-tiny" x="335" y="278">
        COULOIR DE CIRCULATION
      </text>
      <path
        className="floor-route"
        d="M170 181v64h-70M375 181v64h-70M550 181v64h145M375 330v-68h110M660 330v-67h42"
        markerEnd="url(#route-arrow)"
      />
      <rect className="map-green" x="638" y="430" width="111" height="45" rx="3" />
      <text className="floor-tiny" x="648" y="458">
        RASSEMBLEMENT
      </text>
      <path className="floor-route" d="M730 253h38v160h-70" markerEnd="url(#route-arrow)" />
      <text className="floor-tiny" x="65" y="455">
        SCHÉMA FICTIF — NON UTILISABLE POUR UNE ÉVACUATION RÉELLE
      </text>
    </svg>
  );
}
