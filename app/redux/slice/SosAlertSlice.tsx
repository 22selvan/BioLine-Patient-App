import { createSlice } from '@reduxjs/toolkit';
import { UserViewService } from '../service/UserViewService';
import { SosAlertService } from '../service/SosAlertService';

const initialState = {
    sosAlert: [],
};

export const SosAlertSlice = createSlice({
    name: 'sosAlert',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            SosAlertService.endpoints.SosAlert.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------SosAlert---------------->',
                        payload.Message,
                    );
                    state.sosAlert = payload.Message;
                }
            },
        );
    },
});

export const { } = SosAlertSlice.actions;

export default SosAlertSlice.reducer;
