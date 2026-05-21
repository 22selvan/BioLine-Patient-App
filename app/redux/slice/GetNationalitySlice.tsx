import { createSlice } from '@reduxjs/toolkit';
import { GetNationalityService } from '../service/GetNationalityService';

const initialState = {
    getNationality: [],
};

export const GetNationalitySlice = createSlice({
    name: 'getNationality',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            GetNationalityService.endpoints.GetNationality.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------GetNationality---------------->',
                        payload.Message,
                    );
                    state.getNationality = payload.Message;
                }
            },
        );
    },
});

export const { } = GetNationalitySlice.actions;

export default GetNationalitySlice.reducer;


