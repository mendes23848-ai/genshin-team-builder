import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  recommendTeams,
  recommendAbyssPair,
  scoreTeam,
  buildFreeFilterEnemy,
} from '../src/utils/teamBuilder.js';

const personajes = JSON.parse(fs.readFileSync('src/data/personajes.json', 'utf8'));
const reacciones = JSON.parse(fs.readFileSync('src/data/reacciones.json', 'utf8'));
const enemigos = JSON.parse(fs.readFileSync('src/data/enemigos.json', 'utf8'));

const byId = (id) => personajes.find((c) => c.id === id);
const enemyById = (id) => enemigos.find((e) => e.id === id);
const makeInv = (ids, extra = {}) => {
  const inv = {};
  for (const id of ids) {
    inv[id] = { owned: true, constellation: 0, priority: false, ...(extra[id] || {}) };
  }
  return inv;
};

console.log('1. Validando benchmarks de Sección 4 (image48.png)...');
{
  const inv22 = makeInv([
    'viajero_dendro',
    'fischl',
    'kuki_shinobu',
    'collei',
    'xingchiu',
    'lauma',
    'viajero_cryo',
    'kaeya',
    'aliosha',
    'noelle',
    'kachina',
    'aino',
    'viajero_pyro',
    'xiangling',
    'bennett',
    'rosaria',
    'barbara',
    'sacarosa',
  ]);

  const asimon = scoreTeam(
    ['viajero_dendro', 'fischl', 'kuki_shinobu', 'collei'].map(byId),
    enemyById('asimon'),
    reacciones,
    inv22
  );
  assert.equal(asimon.score, 156, `ASIMON esperado 156, obtuvo ${asimon.score}`);

  const nochescarcha = scoreTeam(
    ['xingchiu', 'kuki_shinobu', 'collei', 'lauma'].map(byId),
    enemyById('senor_nochescarcha'),
    reacciones,
    inv22
  );
  assert.equal(
    nochescarcha.score,
    149.4,
    `Señor Nochescarcha esperado 149.4, obtuvo ${nochescarcha.score}`
  );

  const anclamareas = scoreTeam(
    ['viajero_cryo', 'fischl', 'kaeya', 'aliosha'].map(byId),
    enemyById('anclamareas'),
    reacciones,
    inv22
  );
  assert.equal(anclamareas.score, 148, `Anclamareas esperado 148, obtuvo ${anclamareas.score}`);

  const reyDorado = scoreTeam(
    ['noelle', 'kachina', 'aino', 'lauma'].map(byId),
    enemyById('rey_acechador_dorado'),
    reacciones,
    inv22
  );
  // Lauma no habilita Cristalización Lunar; domina Cristalización (38), counter 28, mecánicas 60,
  // consonancia Geo (+12) + Presagio (+14) + no-Lunar (+6) = 32, curación grupal (+12), energía (+6), anti (-10) = 166
  assert.equal(reyDorado.archetype?.nombre, 'Cristalización');
  assert.equal(reyDorado.breakdown.counter, 28);
  assert.equal(reyDorado.breakdown.arquetipo, 38);
  assert.equal(reyDorado.breakdown.mecanicas, 60);
  assert.equal(reyDorado.breakdown.energia, 6);
  assert.equal(reyDorado.breakdown.penalizaciones, -10);

  const cepa = scoreTeam(
    ['viajero_pyro', 'xiangling', 'bennett', 'fischl'].map(byId),
    enemyById('cepa_abismatica'),
    reacciones,
    inv22
  );
  assert.equal(cepa.score, 147, `Cepa Abismática esperado 147, obtuvo ${cepa.score}`);

  const automata = scoreTeam(
    ['xingchiu', 'kaeya', 'rosaria', 'barbara'].map(byId),
    enemyById('automata_fuentenigma_control'),
    reacciones,
    inv22
  );
  assert.equal(automata.score, 135, `Autómata Control esperado 135, obtuvo ${automata.score}`);

  const dragon = scoreTeam(
    ['viajero_dendro', 'fischl', 'kuki_shinobu', 'collei'].map(byId),
    enemyById('dragon_aciagoeterno'),
    reacciones,
    inv22
  );
  assert.equal(dragon.breakdown.counter, 0);
  assert.equal(dragon.breakdown.arquetipo, 58);
  assert.equal(dragon.breakdown.mecanicas, 60);
  assert.equal(dragon.breakdown.consonancia, 19);
  assert.equal(dragon.breakdown.energia, 6);
}

console.log('2. Validando filtros excluyentes H1-H6 e inventario estricto...');
{
  // Inventario pequeño con 2 Viajeros y 2 DPS egoístas
  const inv = makeInv([
    'viajero_dendro',
    'viajero_pyro',
    'xiao',
    'hu_tao',
    'bennett',
    'xingchiu',
    'barbara',
  ]);
  const res = recommendTeams({
    inventory: inv,
    enemy: enemyById('stormterror'),
    allCharacters: personajes,
    reacciones,
  });
  assert.ok(res.teams.length > 0, 'Debe encontrar equipos válidos');
  for (const t of res.teams) {
    // Nunca fuera del inventario
    assert.ok(t.team.every((c) => inv[c.id]?.owned));
    // H1: máx 1 Viajero
    assert.ok(t.team.filter((c) => c.id.startsWith('viajero_')).length <= 1);
    // H2: nunca Xiao + Hu Tao juntos
    const ids = new Set(t.team.map((c) => c.id));
    assert.ok(!(ids.has('xiao') && ids.has('hu_tao')));
  }

  // H4: inmunidad Pyro excluye a Hu Tao como DPS frente a Hipóstasis Pyro
  const resPyroImm = recommendTeams({
    inventory: inv,
    enemy: enemyById('hipostasis_pyro'),
    allCharacters: personajes,
    reacciones,
  });
  for (const t of resPyroImm.teams) {
    assert.ok(!t.team.some((c) => c.id === 'hu_tao'), 'Hu Tao no debe recomendarse vs Hipóstasis Pyro');
  }

  // H5: Chevreuse bloquea equipos con Hydro/Cryo/Anemo/Dendro/Geo
  const invChev = makeInv(['chevreuse', 'fischl', 'bennett', 'arlecchino', 'xingchiu']);
  const resChev = recommendTeams({
    inventory: invChev,
    enemy: enemyById('golem_legado'),
    allCharacters: personajes,
    reacciones,
  });
  for (const t of resChev.teams) {
    if (t.team.some((c) => c.id === 'chevreuse')) {
      assert.ok(t.team.every((c) => c.elemento === 'Pyro' || c.elemento === 'Electro'));
    }
  }

  // H6: Hipóstasis Dendro exige al menos un Dendro (no atacante primario)
  const invDendro = makeInv(['collei', 'fischl', 'barbara', 'keching', 'tignari']);
  const resHipD = recommendTeams({
    inventory: invDendro,
    enemy: enemyById('hipostasis_dendro'),
    allCharacters: personajes,
    reacciones,
  });
  assert.ok(resHipD.teams.length > 0);
  for (const t of resHipD.teams) {
    assert.ok(t.team.some((c) => c.elemento === 'Dendro'));
    assert.ok(!t.team.some((c) => c.id === 'tignari'), 'Tignari DPS primario no debe entrar vs Hipóstasis Dendro');
  }
}

console.log('3. Validando personajes fijados, reemplazos F2P y relajación de supervivencia...');
{
  // Sin Healer ni Escudero: debe relajar supervivencia y emitir aviso
  const invNoSustain = makeInv(['fischl', 'xingchiu', 'xiangling', 'keching', 'sacarosa']);
  const resNoSustain = recommendTeams({
    inventory: invNoSustain,
    enemy: enemyById('asimon'),
    allCharacters: personajes,
    reacciones,
    options: { requerirSupervivencia: true, pinnedIds: ['fischl'] },
  });
  assert.equal(resNoSustain.relaxedSurvival, true);
  assert.ok(resNoSustain.teams.length > 0);
  assert.ok(resNoSustain.teams[0].team.some((c) => c.id === 'fischl'));

  // Reemplazos F2P: si falta Nahida pero tengo Collei/Yaoyao
  const invF2P = makeInv(['collei', 'xingchiu', 'kuki_shinobu', 'viajero_dendro', 'barbara']);
  const resF2P = recommendTeams({
    inventory: invF2P,
    enemy: enemyById('bautista_sacrilego'),
    allCharacters: personajes,
    reacciones,
  });
  assert.ok(resF2P.teams.length > 0);
  const top = resF2P.teams[0];
  assert.ok(Array.isArray(top.replacements));
}

console.log('4. Validando Modo Abismo (2 equipos disjuntos) y Filtro Libre...');
{
  const inv12 = makeInv([
    'hu_tao',
    'xingchiu',
    'yelan',
    'zhongli',
    'alhacen',
    'nahida',
    'kuki_shinobu',
    'barbara',
    'fischl',
    'bennett',
    'xiangling',
    'sacarosa',
  ]);
  const abyss = recommendAbyssPair({
    inventory: inv12,
    enemy1: enemyById('regisvid_cryo'),
    enemy2: enemyById('asimon'),
    allCharacters: personajes,
    reacciones,
  });
  assert.ok(abyss.pairs.length > 0, 'Debe generar pares disjuntos de Abismo');
  const pair = abyss.pairs[0];
  const ids1 = new Set(pair.firstHalf.team.map((c) => c.id));
  const overlap = pair.secondHalf.team.filter((c) => ids1.has(c.id));
  assert.equal(overlap.length, 0, 'No debe repetir ningún personaje entre las dos mitades');

  const freeEnemy = buildFreeFilterEnemy({
    escudos: ['Pyro'],
    inmunidades: ['Pyro'],
    arquetipos: ['Sobreflorecimiento'],
    requerirHealer: true,
  });
  const freeRes = recommendTeams({
    inventory: inv12,
    enemy: freeEnemy,
    allCharacters: personajes,
    reacciones,
  });
  assert.ok(freeRes.teams.length > 0);
}

console.log('5. Validando rendimiento con los 131 personajes marcados (< 1000 ms)...');
{
  const fullInv = makeInv(personajes.map((c) => c.id));
  const t0 = performance.now();
  const resFull = recommendTeams({
    inventory: fullInv,
    enemy: enemyById('senor_nochescarcha'),
    allCharacters: personajes,
    reacciones,
  });
  const dt = performance.now() - t0;
  console.log(`   -> 131 personajes evaluados (${resFull.evaluatedCount} cuartetos) en ${dt.toFixed(1)} ms`);
  assert.ok(resFull.teams.length === 5);
  assert.ok(dt < 1000, `Tiempo demasiado alto: ${dt} ms`);
}

console.log('Todas las pruebas del motor de recomendación pasaron con éxito.');
