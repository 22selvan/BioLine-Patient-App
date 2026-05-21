import { createSlice } from '@reduxjs/toolkit';
import { DeleteMemberService } from '../service/DeleteMemberService';

const initialState = {
    deleteMember: [],
};

export const DeleteMemberSlice = createSlice({
    name: 'deleteMember',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            DeleteMemberService.endpoints.DeleteMember.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------DeleteMember---------------->',
                        payload.Message,
                    );
                    state.deleteMember = payload.Message;
                }
            },
        );
    },
});

export const { } = DeleteMemberSlice.actions;

export default DeleteMemberSlice.reducer;


