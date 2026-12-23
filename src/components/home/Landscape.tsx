export function Landscape() {
  return (
    <div className="world" aria-hidden="true">
      <svg className="mountains" viewBox="0 0 1440 620" preserveAspectRatio="none">
        <defs>
          <linearGradient id="far" x2="0" y2="1">
            <stop stopColor="#8ddfb3" />
            <stop offset=".65" stopColor="#e1fac4" />
          </linearGradient>
          <linearGradient id="mid" x2=".06" y2="1">
            <stop stopColor="#51b689" />
            <stop offset=".46" stopColor="#80d88b" />
            <stop offset="1" stopColor="#047149" />
          </linearGradient>
          <linearGradient id="near" x2=".04" y2="1">
            <stop stopColor="#b9ef98" />
            <stop offset=".32" stopColor="#6bc457" />
            <stop offset=".88" stopColor="#09633c" />
          </linearGradient>
        </defs>
        <path fill="url(#far)" d="M0 364Q127 255 358 386T807 366T1270 334Q1390 349 1440 315V620H0Z" />
        <path fill="url(#mid)" d="M0 361Q177 265 396 413T881 421Q1070 353 1216 404T1440 334V620H0Z" />
        <path fill="url(#mid)" d="M0 392Q216 460 453 473T938 466Q1204 406 1440 383V620H0Z" />
        <path fill="url(#near)" d="M0 407Q295 438 484 513T914 523Q1115 433 1440 447V620H0Z" />
        <path fill="url(#near)" d="M0 526Q340 466 675 546T1440 493V620H0Z" />
      </svg>
    </div>
  );
}
