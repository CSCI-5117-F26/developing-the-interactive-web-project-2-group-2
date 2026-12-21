// import default activity images, images are from https://www.magnific.com
import defaultActivityImg from '#lib/assets/activities/default_activity_img.jpg';

import christmasImg from '#lib/assets/activities/celebrations/christmas.png';
import halloweenImg from '#lib/assets/activities/celebrations/halloween.jpg';
import newYearImg from '#lib/assets/activities/celebrations/new_year.png';
import valentinesImg from '#lib/assets/activities/celebrations/valentine.png';
import birthdayImg from '#lib/assets/activities/celebrations/birthday.png';

import cookingImg from '#lib/assets/activities/indoor/cooking.png';
import diningImg from '#lib/assets/activities/indoor/dining.png';
import gamesImg from '#lib/assets/activities/indoor/games.png';
import movieImg from '#lib/assets/activities/indoor/movie.png';
import studyImg from '#lib/assets/activities/indoor/study.png';

import bikingImg from '#lib/assets/activities/outdoor/bicyling.png';
import campingImg from '#lib/assets/activities/outdoor/camping.jpg';
import hikingImg from '#lib/assets/activities/outdoor/hiking.png';
import iceSkatingImg from '#lib/assets/activities/outdoor/ice_skating.png';

export { defaultActivityImg };

export const defaultActivityImages: Record<string, string> = {
    cooking: cookingImg,
    dining: diningImg,
    games: gamesImg,
    movie: movieImg,
    study: studyImg,
    biking: bikingImg,
    camping: campingImg,
    hiking: hikingImg,
    'ice-skating': iceSkatingImg,
    christmas: christmasImg,
    halloween: halloweenImg,
    'new-year': newYearImg,
    valentines: valentinesImg,
    birthday: birthdayImg
};

const oldImageIds: Record<string, string> = {
    bicyling: 'biking',
    ice_skating: 'ice-skating',
    new_year: 'new-year',
    valentine: 'valentines'
};
export function getActivityImage(activity: {
    image?: string | null;
    defaultImage?: string | null;
}): string {
    if (activity.defaultImage &&
        defaultActivityImages[activity.defaultImage]) {
        return defaultActivityImages[activity.defaultImage];
    }

    const image = activity.image;
    if (!image) return defaultActivityImg;

    if (image.includes('/_app/immutable/assets/')) { // Old default images were stored as generated Vite asset URLs, causing images to not show
        const filename = image.split('/').pop()?.split('.')[0] ?? '';
        const id = oldImageIds[filename] ?? filename;

        return defaultActivityImages[id] ?? defaultActivityImg;
    }
    return image;  // Return the custom uploaded Blob URL as-is
}
