import { getStateCollection } from "./entities/entity_state";

export async function genStateIntValue(name: string) {

    let state = getStateCollection();

    let result = await state.findOneAndUpdate(
        {name: name},
        {$inc: {intValue: 1}},
        {
            returnDocument: 'before',
            upsert: true,
        }
    );


    if (!result) throw new Error(`Invalid database state: ${name}`);

    return result.intValue;
}

