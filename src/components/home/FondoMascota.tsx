export default function FondoMascota() {
  return (
    <svg viewBox="0 0 402 360" className="block w-full h-auto" role="img" aria-label="Hora Libre">
      <defs>
        <clipPath id="login-ojo-izq"><ellipse cx="92" cy="235" rx="59" ry="61" /></clipPath>
        <clipPath id="login-ojo-der"><ellipse cx="301" cy="235" rx="59" ry="61" /></clipPath>
        <path id="login-arco" d="M0 130Q201 46 402 130" />
      </defs>

      {/* Cielo crema: su borde inferior es la curva de la cabeza */}
      <path className="login-cielo fill-crema" d="M0 0H402V143Q201 59 0 143Z" />

      <g className="login-cara">
        {/* Logo curvo */}
        <text className="font-display font-semibold" fontSize="46" letterSpacing="4">
          <textPath href="#login-arco" startOffset="5%">
            <tspan className="fill-ambar">H</tspan>
            <tspan className="fill-naranja">o</tspan>
            <tspan className="fill-teal">r</tspan>
            <tspan className="fill-naranja">a</tspan>
          </textPath>
        </text>
        <text className="font-display font-semibold" fontSize="46" letterSpacing="4">
          <textPath href="#login-arco" startOffset="59%">
            <tspan className="fill-naranja">L</tspan>
            <tspan className="fill-teal">i</tspan>
            <tspan className="fill-ambar">b</tspan>
            <tspan className="fill-naranja">r</tspan>
            <tspan className="fill-ambar">e</tspan>
          </textPath>
        </text>

        {/* Hoja y tallo */}
        <path className="login-hoja fill-teal" d="M153 35C180 33 194 45 189 74C166 73 153 58 153 35Z" />
        <path className="stroke-carbon" d="M181 104C179 78 190 67 215 57" fill="none" strokeWidth="7" />

        {/* Ojos: el clipPath recorta la pupila */}
        <g className="login-ojo" style={{ transformOrigin: "92px 235px" }} clipPath="url(#login-ojo-izq)">
          <ellipse className="fill-crema" cx="92" cy="235" rx="59" ry="61" />
          <ellipse className="login-pupila fill-carbon" cx="95" cy="275" rx="36" ry="43" />
        </g>
        <g className="login-ojo" style={{ transformOrigin: "301px 235px" }} clipPath="url(#login-ojo-der)">
          <ellipse className="fill-crema" cx="301" cy="235" rx="59" ry="61" />
          <ellipse className="login-pupila fill-carbon" cx="299" cy="278" rx="36" ry="43" />
        </g>

        {/* Sonrisa */}
        <path className="stroke-carbon" d="M184 323C190 335 202 339 214 339C232 339 243 318 246 298"
          fill="none" strokeWidth="10" strokeLinecap="round" />
      </g>
    </svg>
  );
}