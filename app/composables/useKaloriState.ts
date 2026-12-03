import type { FoodEntryItem } from '~~/shared/types/kalori'
import type { ConsumptionCategoryKey, MealTypeKey } from '~~/shared/utils/calories'
import { formatDateInTimeZone } from '~~/shared/utils/dates'

export interface FoodModalPrefill {
  foodId?: number | null
  nama?: string
  kategori?: ConsumptionCategoryKey
  kaloriPerPorsi?: number
  porsi?: number
  jenisMakan?: MealTypeKey
  gulaG?: number | null
  proteinG?: number | null
  karboG?: number | null
  lemakG?: number | null
}

export interface EntryTipBanner {
  judul: string
  pesan: string
}

export function useKaloriState() {
  const { user } = useAuthUser()
  const activeTimeZone = computed(() => user.value?.zonaWaktu || 'Asia/Jakarta')

  const selectedDate = useState<string>('kalori-selected-date', () =>
    formatDateInTimeZone(new Date(), 'Asia/Jakarta'),
  )

  const foodModalOpen = useState<boolean>('kalori-food-modal-open', () => false)
  const editingEntry = useState<FoodEntryItem | null>('kalori-editing-entry', () => null)
  const modalPrefill = useState<FoodModalPrefill | null>('kalori-modal-prefill', () => null)
  const quickSearchOpen = useState<boolean>('kalori-quick-search-open', () => false)
  const dataVersion = useState<number>('kalori-data-version', () => 0)
  const latestTip = useState<EntryTipBanner | null>('kalori-latest-tip', () => null)

  function bumpDataVersion() {
    dataVersion.value += 1
  }

  function openAddFoodModal(prefill?: FoodModalPrefill) {
    editingEntry.value = null
    modalPrefill.value = prefill ?? null
    foodModalOpen.value = true
  }

  function openEditFoodModal(entry: FoodEntryItem) {
    editingEntry.value = entry
    modalPrefill.value = null
    foodModalOpen.value = true
  }

  function closeFoodModal() {
    foodModalOpen.value = false
    editingEntry.value = null
    modalPrefill.value = null
  }

  function getTodayForUser(): string {
    return formatDateInTimeZone(new Date(), activeTimeZone.value)
  }

  return {
    activeTimeZone,
    selectedDate,
    foodModalOpen,
    editingEntry,
    modalPrefill,
    quickSearchOpen,
    dataVersion,
    latestTip,
    bumpDataVersion,
    openAddFoodModal,
    openEditFoodModal,
    closeFoodModal,
    getTodayForUser,
  }
}
