import { createSlice } from '@reduxjs/toolkit';
import { EditMemberService } from '../service/EditPatientService';

const initialState = {
    editMember: [],
};

export const EditMemberSlice = createSlice({
    name: 'editMember',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            EditMemberService.endpoints.EditMember.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------EditMember---------------->',
                        payload.Message,
                    );
                    state.editMember = payload.Message;
                }
            },
        );
    },
});

export const { } = EditMemberSlice.actions;

export default EditMemberSlice.reducer;


