import {league} from './league';
league(process.env.LEAGUE_DB||'parcel-league.sqlite').listen(Number(process.env.PORT||8787),'127.0.0.1');
