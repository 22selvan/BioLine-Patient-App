import { createSlice } from '@reduxjs/toolkit';
import { GetRefferDetailService } from '../service/GetRefferDetailService';

const initialState = {
    getRefferDetail: [],
};

export const GetRefferDetailSlice = createSlice({
    name: 'getRefferDetail',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            GetRefferDetailService.endpoints.GetRefferDetail.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------GetRefferDetail---------------->',
                        payload.Message,
                    );
                    state.getRefferDetail = payload.Message;
                }
            },
        );
    },
});

export const { } = GetRefferDetailSlice.actions;

export default GetRefferDetailSlice.reducer;


