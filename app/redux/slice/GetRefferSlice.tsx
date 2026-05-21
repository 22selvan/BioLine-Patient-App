import { createSlice } from '@reduxjs/toolkit';
import { GetTitleService } from '../service/GetTitleService';
import { GetReferrerService } from '../service/GetRefferService';

const initialState = {
    getReffer: [],
};

export const GetRefferSlice = createSlice({
    name: 'getReffer',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            GetReferrerService.endpoints.GetReffer.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------GetReffer---------------->',
                        payload.Message,
                    );
                    state.getReffer = payload.Message;
                }
            },
        );
    },
});

export const { } = GetRefferSlice.actions;

export default GetRefferSlice.reducer;


