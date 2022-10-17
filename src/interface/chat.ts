interface ChatRoomList {
  userId: number | string;
  chatRoomId: number | string;
  latestMessage: string;
  lastUsedDate: number;
  unreadCount: number;
  firstName: string;
  profilePic: string;
  chatGroupUser: any[];
}

export { ChatRoomList };
