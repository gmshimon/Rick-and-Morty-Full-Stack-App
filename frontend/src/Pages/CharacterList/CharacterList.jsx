'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import { Label } from '@/components/ui/label'
import EditCharacterModal from '@/components/modals/EditCharacterModal'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { useDispatch, useSelector } from 'react-redux'
import {
  deleteMyCharacter,
  getMyCharacter,
  reset,
  updateMyCharacter
} from '@/lib/Features/characterSlice'
import Loading from '@/components/Loading/Loading'
import AddCharacterModal from '@/components/AddCharacterModal/AddCharacterModal'

const CharacterList = () => {
  const router = useRouter()
  const {
    myCharacters,
    createCharacterLoading,
    createCharacterSuccess,
    createCharacterError,
    getCharacterLoading,
    deleteCharacterLoading,
    deleteCharacterSuccess,
    deleteCharacterError,
    updateCharacterLoading,
    updateCharacterSuccess,
    updateCharacterError
  } = useSelector(state => state.character)

  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedCharacter, setSelectedCharacter] = useState(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [characterToDelete, setCharacterToDelete] = useState(null)
  const totalCharacters = myCharacters?.length || 0
  const aliveCount =
    myCharacters?.filter(char => char.status === 'Alive').length || 0
  const deadCount =
    myCharacters?.filter(char => char.status === 'Dead').length || 0
  const unknownCount = Math.max(totalCharacters - aliveCount - deadCount, 0)
  const speciesCount = new Set(
    (myCharacters || []).map(char => char.species || 'Unknown')
  ).size || 0
  const totalPages = Math.max(
    Math.ceil((myCharacters?.length || 0) / itemsPerPage),
    1
  )

  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(getMyCharacter())
  }, [dispatch, updateCharacterSuccess, createCharacterSuccess])

  useEffect(() => {
    if (createCharacterSuccess) {
      toast.success('Character added successfully!', {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'dark'
      })
      dispatch(reset())
    }
    if (createCharacterError) {
      toast.error('Failed to add character', {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'dark'
      })
      dispatch(reset())
    }
    if (deleteCharacterError) {
      toast.error('Failed to delete character', {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'dark'
      })
      dispatch(reset())
    }
    if (deleteCharacterSuccess) {
      toast.success('Character deleted successfully!', {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'dark'
      })
      dispatch(reset())
    }
    if (updateCharacterSuccess) {
      toast.success('Character updated successfully!', {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'dark'
      })
      dispatch(reset())
    }
    if (updateCharacterError) {
      toast.error('Failed to update character', {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'dark'
      })
      dispatch(reset())
    }
    // if (reGenBackstorySuccess) {
    //   toast.success('Backstory re-generated successfully!', {
    //     position: 'top-right',
    //     autoClose: 3000,
    //     hideProgressBar: false,
    //     closeOnClick: true,
    //     pauseOnHover: true,
    //     draggable: true,
    //     progress: undefined,
    //     theme: 'dark'
    //   })
    //   dispatch(reset())
    // }
  }, [
    dispatch,
    createCharacterSuccess,
    createCharacterError,
    deleteCharacterSuccess,
    deleteCharacterError,
    updateCharacterSuccess,
    updateCharacterError
  ])

  const handleEditCharacter = character => {
    setSelectedCharacter(character)
    setEditModalOpen(true)
  }

  const handleSaveEdit = editedCharacter => {
    dispatch(
      updateMyCharacter({ id: editedCharacter._id, updates: editedCharacter })
    )
    setEditModalOpen(false)
  }

  const handleDeleteClick = id => {
    setCharacterToDelete(id)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = () => {
    dispatch(deleteMyCharacter(characterToDelete))
    setDeleteDialogOpen(false)
    setCharacterToDelete(null)
  }

  const paginatedCharacters =
    myCharacters
      ?.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage) ||
    []
  const showingStart =
    totalCharacters === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1
  const showingEnd = Math.min(currentPage * itemsPerPage, totalCharacters)

  const statusTone = status => {
    if (status === 'Alive')
      return 'bg-emerald-100 text-emerald-800 border border-emerald-200'
    if (status === 'Dead')
      return 'bg-rose-100 text-rose-800 border border-rose-200'
    return 'bg-slate-100 text-slate-800 border border-slate-200'
  }

  return (
    <div className='space-y-6'>
      <ToastContainer />
      {getCharacterLoading ||
      deleteCharacterLoading ||
      updateCharacterLoading ||
      createCharacterLoading ? (
        <div className='flex justify-center items-center h-screen'>
          <Loading />
        </div>
      ) : (
        <div className='space-y-5'>
          <Card className='relative overflow-hidden border-0 bg-gradient-to-r from-sky-600 via-indigo-600 to-indigo-700 text-white shadow-xl'>
            <div className='absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,white,transparent_25%),radial-gradient(circle_at_80%_0%,white,transparent_20%)]' />
            <div className='relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between p-6'>
              <div className='space-y-2'>
                <p className='text-xs uppercase tracking-[0.2em] text-white/70'>
                  Roster overview
                </p>
                <h2 className='text-3xl font-bold leading-tight'>
                  Character List
                </h2>
                <p className='text-white/80 text-sm max-w-xl'>
                  Browse your creations, jump into relationships, or refine
                  their details - all in one place.
                </p>
              </div>
              <div className='flex flex-wrap items-center gap-3'>
                <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
                  <Card className='bg-white/10 backdrop-blur border-white/20 px-4 py-3 text-white shadow-sm'>
                    <p className='text-xs uppercase text-white/70'>Total</p>
                    <p className='text-2xl font-semibold'>{totalCharacters}</p>
                  </Card>
                  <Card className='bg-white/10 backdrop-blur border-white/20 px-4 py-3 text-white shadow-sm'>
                    <p className='text-xs uppercase text-white/70'>Alive</p>
                    <p className='text-2xl font-semibold'>{aliveCount}</p>
                  </Card>
                  <Card className='bg-white/10 backdrop-blur border-white/20 px-4 py-3 text-white shadow-sm'>
                    <p className='text-xs uppercase text-white/70'>Dead</p>
                    <p className='text-2xl font-semibold'>{deadCount}</p>
                  </Card>
                  <Card className='bg-white/10 backdrop-blur border-white/20 px-4 py-3 text-white shadow-sm'>
                    <p className='text-xs uppercase text-white/70'>Species</p>
                    <p className='text-2xl font-semibold'>{speciesCount}</p>
                  </Card>
                </div>
                <AddCharacterModal />
              </div>
            </div>
          </Card>

          <Card className='p-6 shadow-sm border border-border/80'>
            <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-4'>
              <div className='space-y-1'>
                <h3 className='text-lg font-semibold'>Manage your roster</h3>
                <p className='text-sm text-muted-foreground'>
                  View details, edit, or remove characters without leaving the
                  list.
                </p>
              </div>
              <div className='flex items-center gap-3'>
                <Label htmlFor='items-per-page' className='text-sm'>
                  Items per page
                </Label>
                <select
                  id='items-per-page'
                  className='border rounded-full px-3 py-2 text-sm bg-muted/50'
                  value={itemsPerPage}
                  onChange={e => setItemsPerPage(Number(e.target.value))}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                </select>
              </div>
            </div>

            <div className='rounded-2xl border bg-card overflow-hidden'>
              <Table>
                <TableHeader>
                  <TableRow className='bg-muted/60'>
                    <TableHead className='text-xs uppercase tracking-wide text-muted-foreground'>
                      Image
                    </TableHead>
                    <TableHead className='text-xs uppercase tracking-wide text-muted-foreground'>
                      Name
                    </TableHead>
                    <TableHead className='text-xs uppercase tracking-wide text-muted-foreground'>
                      Species
                    </TableHead>
                    <TableHead className='text-xs uppercase tracking-wide text-muted-foreground'>
                      Status
                    </TableHead>
                    <TableHead className='text-xs uppercase tracking-wide text-muted-foreground'>
                      Gender
                    </TableHead>
                    <TableHead className='text-xs uppercase tracking-wide text-muted-foreground'>
                      Origin
                    </TableHead>
                    <TableHead className='text-xs uppercase tracking-wide text-muted-foreground'>
                      Backstory
                    </TableHead>
                    <TableHead className='text-xs uppercase tracking-wide text-muted-foreground'>
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedCharacters.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className='py-10 text-center text-muted-foreground'
                      >
                        No characters yet. Add one to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedCharacters.map(character => (
                      <TableRow
                        key={character._id}
                        className='hover:bg-muted/70 transition-colors'
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <TableCell>
                          <div className='relative w-12 h-12'>
                            <img
                              src={character.image}
                              alt={`${character.name} avatar`}
                              className='w-12 h-12 rounded-full object-cover border border-border'
                            />
                          </div>
                        </TableCell>
                        <TableCell className='font-medium'>
                          {character.name}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant='secondary'
                            className='rounded-full px-3 py-1 text-xs capitalize'
                          >
                            {character.species || 'Unknown'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant='secondary'
                            className={`${statusTone(
                              character.status
                            )} rounded-full px-3 py-1 text-xs`}
                          >
                            {character.status || 'Unknown'}
                          </Badge>
                        </TableCell>
                        <TableCell>{character.gender || '-'}</TableCell>
                        <TableCell>{character.origin || '-'}</TableCell>
                        <TableCell
                          title={character.backstory}
                          className='max-w-xs truncate text-muted-foreground'
                        >
                          {character.backstory || 'No backstory yet'}
                        </TableCell>
                        <TableCell>
                          <div className='flex flex-wrap gap-2'>
                            <Button
                              variant='outline'
                              size='sm'
                              onClick={() =>
                                router.push(`/relation/${character._id}`)
                              }
                            >
                              View Details
                            </Button>
                            <Button
                              variant='secondary'
                              size='sm'
                              onClick={() => handleEditCharacter(character)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant='destructive'
                              size='sm'
                              onClick={() => handleDeleteClick(character?._id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between mt-4'>
              <div className='text-sm text-muted-foreground'>
                Showing {showingStart} to {showingEnd} of {totalCharacters}{' '}
                entries
              </div>
              <div className='flex items-center gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <div className='px-3 py-1 rounded-full border text-sm'>
                  Page {currentPage} of {totalPages}
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    setCurrentPage(prev => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage >= totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Edit Modal */}
      <EditCharacterModal
        character={selectedCharacter}
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSave={handleSaveEdit}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {characterToDelete?.name}? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className='flex justify-end gap-2 mt-4'>
            <Button
              variant='outline'
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant='destructive' onClick={handleConfirmDelete}>
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CharacterList
