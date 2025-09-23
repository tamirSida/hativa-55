import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase/config';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';

export async function GET() {
  try {
    // Fetch all admin users from Firestore
    const adminUsersRef = collection(db, 'adminUsers');
    const q = query(
      adminUsersRef, 
      where('isActive', '==', true),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    const adminUsers = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        uid: data.uid,
        email: data.email,
        displayName: data.displayName,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        isActive: data.isActive,
        role: data.role
      };
    });

    return NextResponse.json({
      success: true,
      users: adminUsers
    });

  } catch (error) {
    console.error('Error fetching admin users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch admin users' },
      { status: 500 }
    );
  }
}