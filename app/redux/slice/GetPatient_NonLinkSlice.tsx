import { createSlice } from '@reduxjs/toolkit';
import { GetPatient_NonLinkService } from '../service/GetPatient_NonLinkService';

const initialState = {
    getPatient_NonLink: [],
};

export const GetPatient_NonLinkSlice = createSlice({
    name: 'getPatient_NonLink',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            GetPatient_NonLinkService.endpoints.GetPatient_NonLink.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------GetPatient_NonLink---------------->',
                        payload.Message,
                    );
                    state.getPatient_NonLink = payload.Message;
                }
            },
        );
    },
});

export const { } = GetPatient_NonLinkSlice.actions;

export default GetPatient_NonLinkSlice.reducer;


