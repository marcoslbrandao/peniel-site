// Como cada encontro da agenda aparece nos cartões da Home.
//
// Dia, horário, local e tipo vêm SEMPRE da agenda do app (`agenda_eventos`):
// mudou no Admin, muda no site. Só o nome de exibição e a frase de convite
// são do site, porque a descrição da agenda foi escrita para quem já é da
// igreja ("Reunião de oração e intercessão pelo Zoom.").

import type { Evento } from './dados';
import { DIAS, horaCurta } from './dados';
import { emRecesso } from './datas';

type Apresentacao = { titulo: string; convite: string };

const TEXTOS: { chave: RegExp; texto: Apresentacao }[] = [
  { chave: /culto/i, texto: { titulo: 'Culto Dominical', convite: 'O encontro principal da semana, com louvor, a Palavra de Deus e comunhão. Venha com sua família: as crianças têm um espaço especial para elas. Será uma alegria receber você!' } },
  { chave: /ora[çc][ãa]o/i, texto: { titulo: 'Sala de Oração', convite: 'Um tempo muito especial em que, juntos, buscamos a Deus e oramos uns pelos outros. Venha participar de onde você estiver. É só entrar pelo link.' } },
  { chave: /estudo/i, texto: { titulo: 'Estudo Bíblico', convite: 'Um tempo para aprender mais da Palavra de Deus, compartilhar dúvidas e crescer juntos na fé. Você também pode acompanhar o material pelo app.' } },
  { chave: /jovens|alive/i, texto: { titulo: 'Peniel Alive', convite: 'Um encontro de jovens com fome de Deus, para aprender sobre a vida e crescer na fé. A gente se reúne na casa de um dos jovens. Fale conosco para saber onde será o próximo encontro. Venha fazer parte!' } },
];

const SELO: Record<Evento['tipo'], { rotulo: string; classe: string }> = {
  presencial: { rotulo: 'Presencial', classe: 'selo-presencial' },
  online: { rotulo: 'Online', classe: 'selo-online' },
  casa: { rotulo: 'Nas casas', classe: 'selo-casa' },
};

export type Cartao = {
  id: string;
  dia: string;
  titulo: string;
  quando: string; // "18h · Abbey Square"
  convite: string;
  selo: { rotulo: string; classe: string };
  ehEstudo: boolean;
  ehOracao: boolean;
  diaSemana: number;
  voltaEm: string | null; // só enquanto estiver em recesso
};

function localCurto(e: Evento): string {
  if (/jovens|alive/i.test(e.nome)) return 'Jovens';
  return e.local.split(',')[0].trim();
}

export function cartoes(eventos: Evento[]): Cartao[] {
  return eventos
    .filter((e) => e.recorrente && e.dia_semana !== null)
    .map((e) => {
      const t = TEXTOS.find((x) => x.chave.test(e.nome))?.texto;
      return {
        id: e.id,
        dia: DIAS[e.dia_semana as number],
        titulo: t?.titulo ?? e.nome,
        quando: `${horaCurta(e.horario)} · ${localCurto(e)}`,
        convite: t?.convite ?? e.descricao ?? '',
        selo: SELO[e.tipo] ?? SELO.presencial,
        ehEstudo: /estudo/i.test(e.nome),
        ehOracao: /ora[çc][ãa]o/i.test(e.nome),
        diaSemana: e.dia_semana as number,
        voltaEm: emRecesso(e.volta_em) ? e.volta_em! : null,
      };
    });
}
