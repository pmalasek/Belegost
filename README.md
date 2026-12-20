# Belegost · Noční směna

Krátká česká adventura s vlastní zápletkou, čtyřmi místnostmi a ručně kresleným pixel artem. Jde o volnou poctu osmibitovým textovkám.

![Před hradní branou](nahled.png)

## Hraní

Otevři `dist/index.html` v moderním prohlížeči. Hra funguje bez připojení. Pozice se ukládá do místního úložiště prohlížeče, pokud ho prohlížeč pro daný soubor povoluje.

- Klikni na postavu, předmět v obrázku, podtržené slovo nebo věc v batohu. Můžeš také nejdřív zvolit akci.
- Cestu vybereš na mapě nebo přes tlačítko **Jít**.
- Zkus napsat `prozkoumej rozcestník`, `mluv se strážným` nebo `sněz chléb`. Diakritika je volitelná. Tab doplní příkaz, šipky nahoru a dolů procházejí historii.
- Otazník napoví s aktuální hádankou. **Zpět** vrátí tah. **Deník** zobrazí poslední příkazy a odpovědi.
- Zvuk a obrazový efekt CRT zapneš v horní liště.

## Vývoj

Použij Node.js 24 a npm.

```sh
npm ci
npm test
npm run build
```

Příkaz `npm run build` zkontroluje TypeScript a zabalí celou hru do jediného souboru `dist/index.html`. Pro vývoj slouží `npm run dev` na adrese `http://127.0.0.1:5173`. Po změně zdrojů obnov stránku.

Svět a texty jsou v `src/world.ts`, pravidla a parser v `src/engine.ts`. Kreslení scén, postav a rozhraní zajišťují `src/scene.ts`, `src/actors.ts` a `src/art.ts`. Herní obraz má 320 × 140 pixelů.
