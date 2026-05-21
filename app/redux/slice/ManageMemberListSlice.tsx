import { createSlice } from '@reduxjs/toolkit';
import { ManageMemberListService } from '../service/ManageMemberListService';

const initialState = {
    manageMemberList: [],
};

export const ManageMemberListSlice = createSlice({
    name: 'manageMemberList',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            ManageMemberListService.endpoints.ManageMemberList.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS---------ManageMemberList---------------->',
                        payload.Message,
                    );
                    state.manageMemberList = payload.Message;
                }
            },
        );
    },
});

export const { } = ManageMemberListSlice.actions;

export default ManageMemberListSlice.reducer;


