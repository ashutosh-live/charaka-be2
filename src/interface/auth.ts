
interface Registration{
    firstName: string,
    lastName?: string,
    email: string,
    password: string,
    status: number,
    createdBy: number,
    createdAt: string
}

interface Login{
    email: string,
    password: string,
}

interface UserMapWithRole{
    userId: number,
    roleId: number
}

interface UpdatePassword{
    userId: number,
    password: string
}

interface UpdateProfile{
    userId: number,
    firstName?: string | unknown,
    lastName?: string | unknown,
    phone?: number | unknown,
    address?: string | unknown,
    updatedBy?: string | unknown,
    updatedAt?: string | unknown

}

interface updateUserStatus{
    userId: number,
    statusId: number,
}

export {Registration, Login, UserMapWithRole, UpdatePassword,UpdateProfile,updateUserStatus};