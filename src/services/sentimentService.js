import {analyze} from './analysis';
const sentimentService = {
  async analyzeSentiment(text) {
    try {return (await analyze(text)).sentiment;}
    catch {return 'Unavailable · retry when online';}
  }
};
export default sentimentService;
