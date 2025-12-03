import { Player } from '../schemas/player.schema';
import { Team } from '../schemas/team.schema';

export interface PopulatedPlayer extends Omit<Player, 'teamId'> {
  teamId: Team;
}
