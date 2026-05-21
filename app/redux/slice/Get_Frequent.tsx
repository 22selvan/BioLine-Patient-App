import { createSlice } from '@reduxjs/toolkit';
import { Get_Frequent } from '../service/Get_Frequent';
 
const initialState = {
    getFrequent: [],
};
 
export const GetFrequent = createSlice({
    name: 'getFrequent',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            Get_Frequent.endpoints.Frequent.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------Get_Frequent---------------->',
                        payload.Message,
                    );
                    state.getFrequent = payload.Message;
                }
            },
        );
    },
});
 
export const { } = GetFrequent.actions;
 
export default GetFrequent.reducer;