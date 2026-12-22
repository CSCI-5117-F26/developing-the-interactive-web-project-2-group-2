import { BSON, MongoClient, ObjectId } from 'mongodb';
import { attachDatabasePool } from "@vercel/functions";
import { MONGODB_URI } from '$app/env/private';
export const EJSON = BSON.EJSON; 

export const client = new MongoClient(MONGODB_URI);
attachDatabasePool(client);

export const database = client.db('project2');  // we can change later
const activities = database.collection<Activity>('activities');
const profiles = database.collection<Profile>('profiles');
const subscriptions = database.collection('subscriptions');

type FriendPreview = {
    id: ObjectId,
    name: string,
}

type BucketlistItem = {
    text: string,
    isPublic: boolean,
}


export type Profile = {
    name: string,
    friends: ObjectId[],
    bucketlist: BucketlistItem[],
    bio: string,
    image: string | null,     // img store url of img
    accountId: ObjectId     // unqiue id of user account 
}

export type Activity = {
    title: string,
    description: string,
    date: Date | null,
    location: string,
    size: number,
    participants: FriendPreview[],
    image: string | null,
    scheduled: boolean,
    complete: boolean,
    creator: ObjectId,
    charmColor: string,
    charmEmoji: string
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

function participantFilter(accountIds: string[]) {
	if (accountIds.length === 0) return null;

	const filter = [];
	for (const accountId of accountIds) {
		if (!ObjectId.isValid(accountId)) return null;
		const oid = new ObjectId(accountId);
		filter.push({
			$or: [{ creator: oid }, { "participants.id": oid }]
		});
	}
	return { $and: filter };
}

export async function getUpcomingActivities(limit=0, accountIds?: string | string[]) {
    let today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const filter = { scheduled: true, complete: false, date: { $gte: today }};

    if (accountIds !== undefined) {
        const ids = typeof accountIds === 'string' ? [accountIds] : accountIds;
        const pFilter = participantFilter(ids);
        if (!pFilter) return [];
        Object.assign(filter, pFilter);
    }
    const results = activities.find(filter).sort({ date: 1 });

    if (limit > 0) {
        results.limit(limit);
    }
    const upcomingActivities = await results.toArray();
    return EJSON.serialize(upcomingActivities);
}

export async function getPastActivities(limit=0, accountIds: string[]) {
    if (typeof accountIds === "string") accountIds = [accountIds];
    const pFilter = participantFilter(accountIds);
    const filter: Record<string, unknown> = {
        date: { $lt: new Date() },
        ...pFilter
    };
    const results = activities.find(filter).sort({ date: -1 });
    if (limit > 0) {
        results.limit(limit);
    }

    const upcomingActivities = await results.toArray();
    return EJSON.serialize(upcomingActivities);
}

export async function getNewActivities(limit=0, accountId: string) {
    if (!ObjectId.isValid(accountId)) return [];
    const oid = new ObjectId(accountId);
    const filter: Record<string, unknown> = {
        $and: [
            {$or: [{ scheduled: false },
                   { date: { $gte: new Date() } }
            ]},
            { "participants.id": { $ne: oid } }],
            creator: { $ne: oid }
    };
    const results = activities.find(filter).sort({ date: 1 });
    if (limit > 0) {
        results.limit(limit);
    }

    const pastActivities = await results.toArray();
    return EJSON.serialize(pastActivities);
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


// likely delete, used in onboarding, user cannot add themself to activity if not creator
export async function addParticipant(activityId: string[], userId: string) {
    const user = await profiles.findOne({accountId: new ObjectId(userId)});
    if (user) {
        const userPreview: FriendPreview = {
            id: new ObjectId(userId),
            name: user.name
        }

        const res = await activities.updateMany(
            {
                _id: { $in: activityId.map(id => new ObjectId(id)) },   // Help from AI to merge into one call, instead of using loop
                "participants.id": { $ne: userPreview.id },             // skip if already joined
            },
            { $push: { participants: userPreview } }
        );
        return res.modifiedCount;
    }
    return null;
}

export async function addParticipants(activityId: string, participants: FriendPreview[]) {
    const res = await activities.updateOne(
        {_id: new ObjectId(activityId)},
        {$set: {participants: participants}}
    );

    return res;
}

export async function getProfile(id: string) {
    if (!ObjectId.isValid(id)) return null;
    const user = await profiles.findOne({accountId: new ObjectId(id)});
    return user ? EJSON.serialize(user) : null;
}

export async function createProfile(profile: Profile) {
    await profiles.insertOne(profile);
}

export async function editProfile(modifiedProfile: any, id: string) {
    const res = await profiles.updateOne({accountId: new ObjectId(id)}, {$set: modifiedProfile});

    if ('name' in modifiedProfile) {
        await activities.updateMany(
            {},
            {$set: {"participants.$[elem].name": modifiedProfile.name}},
            {arrayFilters: [{"elem.id": new ObjectId(id)}]}
        )
    }

    return res.modifiedCount == 1 && res.matchedCount == 1;
}

export async function getFriends(limit=0, accountId: string) {
    if (!ObjectId.isValid(accountId)) return [];
    const oid = new ObjectId(accountId);
    const profile = await profiles.findOne({accountId: oid});
    if (!profile?.friends) return [];
    const friendIds = limit == 0 ? profile.friends : profile.friends.slice(0, limit);
    const friends = await profiles.find({accountId: {$in:friendIds}}).toArray();
    return EJSON.serialize(friends);
}

export async function searchProfiles(searchInput: string, accountId: string) {
    // profile search query, exclude the user's account and any accounts they're already friends with

    const trimStr = searchInput.trim();
    if (!trimStr) return [];
    // if user inputs regex characters don't want that to alter the search
    const escapedStr = trimStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // regex 'i' for case insensitive substring matching
    const filter: Record<string, unknown> = {name: { $regex: escapedStr, $options: 'i' }};

    if (accountId && ObjectId.isValid(accountId)) {
        const oid = new ObjectId(accountId);
        const userProfile = await profiles.findOne(
            { accountId: oid },
            { projection: { friends: 1 } }
        );
        filter.accountId = { $nin: [oid, ...(userProfile?.friends ?? [])]};
    }

    const result = await profiles.find(filter).toArray();
    return EJSON.serialize(result);
}

export async function addFriend(userAccId: string, targetAccId: string) {
    if (!ObjectId.isValid(userAccId) || !ObjectId.isValid(targetAccId)) return false;

    const userOID = new ObjectId(userAccId);
    const targetOID = new ObjectId(targetAccId);

    // can't add self
    if (userAccId == targetAccId) return false;

    // add each other as friends
    const result = await profiles.updateOne(
        { accountId: userOID },
        { $addToSet: { friends: targetOID } }
    );
    const res2 = await profiles.updateOne(
        { accountId: targetOID },
        { $addToSet: { friends: userOID } }
    );

    return result.matchedCount === 1 && res2.matchedCount == 1;
}

export async function removeFriend(userAccId: string, targetAccId: string) {
    if (!ObjectId.isValid(userAccId) || !ObjectId.isValid(targetAccId)) return false;

    const userOID = new ObjectId(userAccId);
    const targetOID = new ObjectId(targetAccId);
    
    const result = await profiles.updateOne(
        { accountId: userOID },
        { $pull: { friends: targetOID } }
    );
    const result2 = await profiles.updateOne(
        { accountId: targetOID },
        { $pull: { friends: userOID } }
    );

    return result.matchedCount === 1;
}

export async function getBucketlist(limit=0, accountId: string) {
    if (!ObjectId.isValid(accountId)) return [];
    const oid = new ObjectId(accountId);
    const profile = await profiles.findOne({accountId: oid});
    if (!profile?.bucketlist) return [];
    const bucketlist = limit == 0 ? profile.bucketlist : profile.bucketlist.slice(0, limit);
    return EJSON.serialize(bucketlist);
}

export async function addBucketlist(userAccId: string, bucketlistText: string) {
    if (!ObjectId.isValid(userAccId)) return false;

    const trimText = bucketlistText.trim();
    if (!trimText) return false;
    
    const bucketlistItem: BucketlistItem = {
            text: trimText,
            isPublic: true
    }
    const userOID = new ObjectId(userAccId);
    const result = await profiles.updateOne(
        { accountId: userOID,
            "bucketlist.text": {$ne: trimText}
         },
        { $push: { bucketlist: bucketlistItem } }
    );

    return result.modifiedCount === 1;
}

export async function removeBucketlist(userAccId: string, bucketlistText: string) {
    if (!ObjectId.isValid(userAccId)) return false;

    const userOID = new ObjectId(userAccId);
    
    const result = await profiles.updateOne(
        { accountId: userOID },
        { $pull: { bucketlist: {text: bucketlistText} } }
    );

    return result.modifiedCount === 1;
}

export async function toggleBucketlistPrivacy(userAccId: string, bucketlistText: string) {
    // not an atomic operation-- two queries to read then flip the boolean
    if (!ObjectId.isValid(userAccId)) return false;

	const userOID = new ObjectId(userAccId);
	const profile = await profiles.findOne(
		{ accountId: userOID, 'bucketlist.text': bucketlistText },
        { projection: { bucketlist: 1 } }
	);
	const item = profile?.bucketlist?.find((entry) => entry.text === bucketlistText);
	if (!item) return false;

    const result = await profiles.updateOne(
		{ accountId: userOID, 'bucketlist.text': bucketlistText },
		{ $set: { 'bucketlist.$.isPublic': !item.isPublic } }
	);

	return result.modifiedCount === 1;
}

export async function addSubscription(subscription: PushSubscription, userId: string) {
    await subscriptions.updateOne(
        { endpoint: subscription.endpoint, userId: new ObjectId(userId) },
        {
			$set: {
				userId: new ObjectId(userId),
				subscription,
				updatedAt: new Date()
			}
		},
		{ upsert: true }
    );
}

// Retrieves subscriptions from one user
export async function getSubscriptions(userId: string) {
    if (!ObjectId.isValid(userId)) {
        return false;
    }

    const subscriptionList = await subscriptions.find({userId: new ObjectId(userId)}).toArray();
    return EJSON.serialize(subscriptionList);
}

// Retrieves subscriptions from multiple users
export async function getManySubscriptions(ids: ObjectId[]) {
    const subscriptionList = await subscriptions.find({userId: {$in: ids}}).toArray();
    return EJSON.serialize(subscriptionList);
}

export async function deleteSubscription(userId: string) {
    if (!ObjectId.isValid(userId)) {
        return false;
    }

    await subscriptions.deleteOne({_id: new ObjectId(userId)});
}
