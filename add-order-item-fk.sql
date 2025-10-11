-- Add foreign key relationship between dt_order_item_orim and dt_branch_menu

-- First, check if the FK already exists and drop it if it does
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'fk_orim_brme_id'
        AND table_name = 'dt_order_item_orim'
    ) THEN
        ALTER TABLE dt_order_item_orim DROP CONSTRAINT fk_orim_brme_id;
    END IF;
END $$;

-- Add foreign key constraint
ALTER TABLE dt_order_item_orim
ADD CONSTRAINT fk_orim_brme_id
FOREIGN KEY (orim_brme_id)
REFERENCES dt_branch_menu(brme_id)
ON DELETE RESTRICT
ON UPDATE CASCADE;

-- Create index for better performance on joins
CREATE INDEX IF NOT EXISTS idx_orim_brme_id ON dt_order_item_orim(orim_brme_id);
