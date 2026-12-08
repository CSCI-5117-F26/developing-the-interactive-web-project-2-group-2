import { BSON, MongoClient, ObjectId } from 'mongodb';
import { attachDatabasePool } from "@vercel/functions";
import { MONGODB_URI } from '$app/env/private';
export const EJSON = BSON.EJSON; 

export const client = new MongoClient(MONGODB_URI);
attachDatabasePool(client);

export const database = client.db('project2');  // we can change later
const activities = database.collection('activities');
const profiles = database.collection('profiles');

type FriendPreview = {
    id: ObjectId,
    name: string,
}

export type Profile = {
    name: string,
    friends: FriendPreview[],
    bio: string,
    interests: string[]
    image: File | null,     // profile picture I don't know what type yet
    accountId: ObjectId     // unqiue id of user account 
}

export type Activity = {
    title: string,
    description: string,
    date: Date | null,
    location: string,
    size: number,
    participants: FriendPreview[],
    image: File | null,
    scheduled: boolean,
    complete: boolean
}

// Help from AI for escaping and bug fixes
function escapeRegex(str: string) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getActivities(query='') {
    let activityList;
    if (query == '') {
        activityList = await activities.find().toArray();
    } else {
        let conditions = [];
        let q = query.trim();
        if (q != '') {
            const rx = new RegExp(escapeRegex(q), 'i');
            conditions.push({ $or: [{ title: rx }, { description: rx }, { location: rx }] });   // Help from AI to structure the conditions

            const mongoFilter = conditions.length ? { $and: conditions } : {};
            activityList = await activities.find(mongoFilter).toArray();
        } else {
            activityList = await activities.find().toArray();
        }
    }

    return EJSON.serialize(activityList);
}

export async function getActivity(id: string) {
    if (!ObjectId.isValid(id)) return null;

    const activity = await activities.findOne({_id: new ObjectId(id)});
    return activity ? EJSON.serialize(activity) : null;
}

export async function getUpcomingActivities(limit=0) {
    const upcomingActivities = await activities.find({scheduled: true, complete: false}).limit(limit).toArray();        // TODO: include ones user is in
    return EJSON.serialize(upcomingActivities);
}

export async function getNewActivities(limit=0) {
    const upcomingActivities = await activities.find({scheduled: false}).limit(limit).toArray();        // TODO: only show user is not in
    return EJSON.serialize(upcomingActivities);
}

export async function createActivity(activity: Activity, participants: any[]) {
    for (const participant of participants) {
        participant.id = new ObjectId(participant.id);
    }
    activity.participants = participants;

    await activities.insertOne(activity);
}

export async function deleteActivity(id: string) {
    const res = await activities.deleteOne({_id: new ObjectId(id)});
    return res.deletedCount == 1;
}

export async function editActivity(modifiedActivity: any, id: string) {
    const res = await activities.updateOne({_id: new ObjectId(id)}, {$set: modifiedActivity});
    return res.modifiedCount == 1 && res.matchedCount == 1;
}

export async function scheduleActivity(id: string) {
    const res = await activities.updateOne({_id: new ObjectId(id)}, {$set: {scheduled: true}});
    return res.modifiedCount == 1 && res.matchedCount == 1;
}

export async function getProfile(id: string) {
    if (!ObjectId.isValid(id)) return null;

    const user = await profiles.findOne({_id: new ObjectId(id)});
    return user ? EJSON.serialize(user) : null;
}

export async function createProfile(profile: Profile) {
    await profiles.insertOne(profile);
}

export async function editProfile(modifiedProfile: any, id: string) {
    const res = await profiles.updateOne({accountId: new ObjectId(id)}, {$set: modifiedProfile});
    return res.modifiedCount == 1 && res.matchedCount == 1;
}

export async function getProfiles() {
    const users = await profiles.find().toArray();
    return EJSON.serialize(users);
}
