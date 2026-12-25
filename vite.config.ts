import {defineConfig} from 'vite';
const endpoint=(process.env.PARCEL_LEAGUE_URL??'https://parcel-fit-league.pradip-parmar-codes.workers.dev').replace(/\/$/,'');
if(endpoint&&!/^https:\/\//.test(endpoint)&&!/^http:\/\/127\.0\.0\.1:\d+$/.test(endpoint)){
 throw Error('Use HTTPS for the leaderboard service.');
}
export default defineConfig({define:{__LEAGUE_URL__:JSON.stringify(endpoint)}});
